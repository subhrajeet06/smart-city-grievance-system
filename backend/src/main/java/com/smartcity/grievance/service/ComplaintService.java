package com.smartcity.grievance.service;

import com.smartcity.grievance.dto.ai.AiClassificationResult;
import com.smartcity.grievance.dto.complaint.*;
import com.smartcity.grievance.entity.*;
import com.smartcity.grievance.exception.BadRequestException;
import com.smartcity.grievance.exception.ResourceNotFoundException;
import com.smartcity.grievance.repository.*;
import com.smartcity.grievance.util.ComplaintCodeGenerator;
import com.smartcity.grievance.util.ComplaintMapper;
import com.smartcity.grievance.util.SecurityUtil;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final EscalationHistoryRepository escalationHistoryRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final ComplaintCodeGenerator codeGenerator;
    private final SecurityUtil securityUtil;

    private final AIClassificationService aiClassificationService;
    private final DepartmentRoutingService departmentRoutingService;
    private final NotificationService notificationService;

    @PostConstruct
    public void initCodeSequence() {
        codeGenerator.initSequence(complaintRepository.count());
    }

    // ──────────────────────────────────────────────────────────────────
    // Citizen: Create complaint → trigger async AI classification
    // ──────────────────────────────────────────────────────────────────
    @Transactional
    public ComplaintResponse createComplaint(ComplaintRequest request) {
        User currentUser = securityUtil.getCurrentUser();

        String complaintCode;
        do {
            complaintCode = codeGenerator.generate();
        } while (complaintRepository.findByComplaintCode(complaintCode).isPresent());

        Complaint complaint = Complaint.builder()
                .complaintCode(complaintCode)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .location(request.getLocation())
                .ward(request.getWard())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .imageUrl(request.getImageUrl())
                .status(ComplaintStatus.SUBMITTED)
                .priority(Priority.MEDIUM)  // will be overwritten by AI
                .escalationLevel(0)
                .user(currentUser)
                .build();

        Complaint saved = complaintRepository.save(complaint);

        // Record initial status history
        historyRepository.save(ComplaintStatusHistory.builder()
                .complaint(saved)
                .newStatus(ComplaintStatus.SUBMITTED)
                .remarks("Complaint submitted by citizen")
                .updatedBy(currentUser)
                .build());

        // Fire async AI classification + routing (non-blocking)
        classifyAndRouteAsync(saved.getId());

        // Send submitted notification
        notificationService.notifyComplaintSubmitted(saved);

        return ComplaintMapper.toResponse(saved);
    }

    /**
     * Async: classify with Gemini → route to department → assign officer → set SLA deadline.
     * Runs in background so the citizen's submission responds immediately.
     */
    @Async
    public void classifyAndRouteAsync(Long complaintId) {
        try {
            Complaint complaint = complaintRepository.findById(complaintId)
                    .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

            // 1. AI Classification
            AiClassificationResult result = aiClassificationService.classify(
                    complaint.getTitle(), complaint.getDescription());

            complaint.setAiCategory(result.getCategory());
            complaint.setAiConfidence(result.getConfidence());
            complaint.setPriority(result.getPriority());
            complaint.setAiSentiment(result.getSentiment());

            if (result.getKeywords() != null && !result.getKeywords().isEmpty()) {
                complaint.setAiKeywords(String.join(", ", result.getKeywords()));
            }

            // 2. Set SLA deadline based on priority
            LocalDateTime slaDeadline = LocalDateTime.now()
                    .plusHours(result.getPriority().getSlaHours());
            complaint.setSlaDeadline(slaDeadline);

            complaint.setStatus(ComplaintStatus.AI_CLASSIFIED);
            complaint = complaintRepository.save(complaint);

            historyRepository.save(ComplaintStatusHistory.builder()
                    .complaint(complaint)
                    .oldStatus(ComplaintStatus.SUBMITTED)
                    .newStatus(ComplaintStatus.AI_CLASSIFIED)
                    .remarks(String.format("AI classified as %s (confidence: %s%%, priority: %s)",
                            result.getCategory() != null ? result.getCategory().getDisplayName() : "Other",
                            result.getConfidence(), result.getPriority()))
                    .updatedBy(complaint.getUser())
                    .build());

            // 3. Auto-route to department
            Optional<Department> dept = departmentRoutingService.routeToDepartment(result.getCategory());
            if (dept.isPresent()) {
                complaint.setDepartment(dept.get());

                // 4. Auto-assign officer
                Optional<User> officer = departmentRoutingService.assignOfficer(dept.get());
                if (officer.isPresent()) {
                    complaint.setAssignedOfficer(officer.get());
                    complaint.setStatus(ComplaintStatus.ASSIGNED);
                    complaint = complaintRepository.save(complaint);

                    historyRepository.save(ComplaintStatusHistory.builder()
                            .complaint(complaint)
                            .oldStatus(ComplaintStatus.AI_CLASSIFIED)
                            .newStatus(ComplaintStatus.ASSIGNED)
                            .remarks(String.format("Auto-routed to %s and assigned to %s",
                                    dept.get().getName(), officer.get().getName()))
                            .updatedBy(complaint.getUser())
                            .build());
                } else {
                    complaint = complaintRepository.save(complaint);
                    log.warn("No officers available in department {} for complaint {}",
                            dept.get().getName(), complaint.getComplaintCode());
                }
            } else {
                complaintRepository.save(complaint);
                log.warn("No department found for AI category {} on complaint {}",
                        result.getCategory(), complaint.getComplaintCode());
            }

        } catch (Exception e) {
            log.error("Async classification/routing failed for complaint {}: {}",
                    complaintId, e.getMessage(), e);
        }
    }

    // ──────────────────────────────────────────────────────────────────
    // Get complaints (role-aware)
    // ──────────────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaints(ComplaintStatus status, String category, Priority priority, Long departmentId) {
        User currentUser = securityUtil.getCurrentUser();

        List<Complaint> complaints = switch (currentUser.getRole()) {
            case CITIZEN -> complaintRepository.findByUserId(currentUser.getId());
            case OFFICER -> complaintRepository.findByAssignedOfficerId(currentUser.getId());
            case ADMIN   -> complaintRepository.filterComplaints(status, priority, category, departmentId);
        };

        // In-memory filter for non-admin (admin filtering done at DB level)
        if (currentUser.getRole() != Role.ADMIN) {
            complaints = complaints.stream()
                    .filter(c -> status == null || c.getStatus() == status)
                    .filter(c -> category == null || category.isEmpty() || (c.getCategory() != null && c.getCategory().equalsIgnoreCase(category)))
                    .filter(c -> priority == null || c.getPriority() == priority)
                    .filter(c -> departmentId == null || (c.getDepartment() != null && c.getDepartment().getId().equals(departmentId)))
                    .collect(Collectors.toList());
        }

        return complaints.stream().map(ComplaintMapper::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long id) {
        Complaint c = findOrThrow(id);
        validateAccess(c, securityUtil.getCurrentUser());
        return ComplaintMapper.toResponse(c);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> getComplaintHistory(Long id) {
        Complaint c = findOrThrow(id);
        validateAccess(c, securityUtil.getCurrentUser());
        return historyRepository.findByComplaintIdOrderByTimestampAsc(id)
                .stream().map(ComplaintMapper::toHistoryResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EscalationHistoryResponse> getEscalationHistory(Long id) {
        Complaint c = findOrThrow(id);
        validateAccess(c, securityUtil.getCurrentUser());
        return escalationHistoryRepository.findByComplaintIdOrderByEscalationTimeAsc(id)
                .stream().map(ComplaintMapper::toEscalationResponse).collect(Collectors.toList());
    }

    // ──────────────────────────────────────────────────────────────────
    // Citizen: update (only while SUBMITTED)
    // ──────────────────────────────────────────────────────────────────
    @Transactional
    public ComplaintResponse updateComplaint(Long id, ComplaintRequest request) {
        Complaint complaint = findOrThrow(id);
        User currentUser = securityUtil.getCurrentUser();

        if (currentUser.getRole() == Role.CITIZEN) {
            if (!complaint.getUser().getId().equals(currentUser.getId()))
                throw new BadRequestException("You can only edit your own complaints");
            if (complaint.getStatus() != ComplaintStatus.SUBMITTED)
                throw new BadRequestException("Complaint can only be edited while in SUBMITTED status");
        } else if (currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You do not have permission to edit this complaint");
        }

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setLocation(request.getLocation());
        complaint.setWard(request.getWard());
        complaint.setLatitude(request.getLatitude());
        complaint.setLongitude(request.getLongitude());
        if (request.getImageUrl() != null) complaint.setImageUrl(request.getImageUrl());

        return ComplaintMapper.toResponse(complaintRepository.save(complaint));
    }

    @Transactional
    public void deleteComplaint(Long id) {
        Complaint complaint = findOrThrow(id);
        User currentUser = securityUtil.getCurrentUser();

        if (currentUser.getRole() == Role.CITIZEN) {
            if (!complaint.getUser().getId().equals(currentUser.getId()))
                throw new BadRequestException("You can only delete your own complaints");
            if (complaint.getStatus() != ComplaintStatus.SUBMITTED)
                throw new BadRequestException("Only SUBMITTED complaints can be deleted");
        } else if (currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You do not have permission to delete this complaint");
        }

        complaintRepository.delete(complaint);
    }

    // ──────────────────────────────────────────────────────────────────
    // Admin: assign / reassign
    // ──────────────────────────────────────────────────────────────────
    @Transactional
    public ComplaintResponse assignComplaint(AssignComplaintRequest request) {
        Complaint complaint = findOrThrow(request.getComplaintId());
        User admin = securityUtil.getCurrentUser();

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));

        User officer = userRepository.findById(request.getOfficerId())
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found: " + request.getOfficerId()));

        if (officer.getRole() != Role.OFFICER)
            throw new BadRequestException("Selected user is not an Officer");
        if (officer.getDepartment() == null || !officer.getDepartment().getId().equals(department.getId()))
            throw new BadRequestException("Officer does not belong to the selected department");

        ComplaintStatus oldStatus = complaint.getStatus();

        complaint.setDepartment(department);
        complaint.setAssignedOfficer(officer);
        complaint.setStatus(ComplaintStatus.ASSIGNED);

        Complaint saved = complaintRepository.save(complaint);

        historyRepository.save(ComplaintStatusHistory.builder()
                .complaint(saved)
                .oldStatus(oldStatus)
                .newStatus(ComplaintStatus.ASSIGNED)
                .remarks(String.format("Manually assigned to %s (%s) by %s",
                        officer.getName(), department.getName(), admin.getName()))
                .updatedBy(admin)
                .build());

        return ComplaintMapper.toResponse(saved);
    }

    // ──────────────────────────────────────────────────────────────────
    // Officer: update status
    // ──────────────────────────────────────────────────────────────────
    @Transactional
    public ComplaintResponse updateStatusByOfficer(Long complaintId, UpdateStatusRequest request) {
        Complaint complaint = findOrThrow(complaintId);
        User officer = securityUtil.getCurrentUser();

        if (complaint.getAssignedOfficer() == null || !complaint.getAssignedOfficer().getId().equals(officer.getId()))
            throw new BadRequestException("You are not assigned to this complaint");

        ComplaintStatus newStatus = request.getStatus();
        ComplaintStatus currentStatus = complaint.getStatus();

        validateOfficerTransition(currentStatus, newStatus);

        if (newStatus == ComplaintStatus.RESOLVED) {
            if (request.getResolutionImageUrl() == null || request.getResolutionImageUrl().isBlank())
                throw new BadRequestException("Resolution image is required");
            if (request.getRemarks() == null || request.getRemarks().isBlank())
                throw new BadRequestException("Resolution remark is required");
            complaint.setResolutionImageUrl(request.getResolutionImageUrl());
            complaint.setResolutionRemark(request.getRemarks());
        }

        complaint.setStatus(newStatus);
        Complaint saved = complaintRepository.save(complaint);

        historyRepository.save(ComplaintStatusHistory.builder()
                .complaint(saved)
                .oldStatus(currentStatus)
                .newStatus(newStatus)
                .remarks(request.getRemarks())
                .updatedBy(officer)
                .build());

        // Notify citizen
        if (newStatus == ComplaintStatus.RESOLVED) {
            notificationService.notifyComplaintResolved(saved);
        } else {
            notificationService.notifyStatusChanged(saved, currentStatus.name(), newStatus.name());
        }

        return ComplaintMapper.toResponse(saved);
    }

    private void validateOfficerTransition(ComplaintStatus current, ComplaintStatus next) {
        boolean valid = switch (current) {
            case ASSIGNED -> next == ComplaintStatus.IN_PROGRESS || next == ComplaintStatus.RESOLVED;
            case IN_PROGRESS -> next == ComplaintStatus.RESOLVED;
            default -> false;
        };
        if (!valid) throw new BadRequestException(
                "Invalid status transition from " + current + " to " + next);
    }

    // ──────────────────────────────────────────────────────────────────
    // Admin: statistics
    // ──────────────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public Map<String, Long> getStatistics() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total",      complaintRepository.countAll());
        stats.put("pending",    complaintRepository.countByStatus(ComplaintStatus.SUBMITTED)
                              + complaintRepository.countByStatus(ComplaintStatus.AI_CLASSIFIED));
        stats.put("assigned",   complaintRepository.countByStatus(ComplaintStatus.ASSIGNED));
        stats.put("inProgress", complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS));
        stats.put("resolved",   complaintRepository.countByStatus(ComplaintStatus.RESOLVED));
        stats.put("closed",     complaintRepository.countByStatus(ComplaintStatus.CLOSED));
        stats.put("critical",   complaintRepository.countByPriority(Priority.CRITICAL));
        stats.put("high",       complaintRepository.countByPriority(Priority.HIGH));
        return stats;
    }

    // ──────────────────────────────────────────────────────────────────
    // Helpers
    // ──────────────────────────────────────────────────────────────────
    private Complaint findOrThrow(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + id));
    }

    private void validateAccess(Complaint complaint, User user) {
        switch (user.getRole()) {
            case CITIZEN -> {
                if (!complaint.getUser().getId().equals(user.getId()))
                    throw new BadRequestException("You do not have access to this complaint");
            }
            case OFFICER -> {
                if (complaint.getAssignedOfficer() == null
                        || !complaint.getAssignedOfficer().getId().equals(user.getId()))
                    throw new BadRequestException("You are not assigned to this complaint");
            }
            case ADMIN -> { /* full access */ }
        }
    }
}
