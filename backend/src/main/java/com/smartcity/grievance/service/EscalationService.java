package com.smartcity.grievance.service;

import com.smartcity.grievance.entity.Complaint;
import com.smartcity.grievance.entity.EscalationHistory;
import com.smartcity.grievance.repository.ComplaintRepository;
import com.smartcity.grievance.repository.EscalationHistoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Runs every 30 minutes to check for SLA breaches and escalate accordingly:
 *
 * Level 0 → 1: SLA deadline exceeded → Senior Officer notified
 * Level 1 → 2: SLA + extra buffer exceeded → Department Head notified
 * Level 2 → 3: SLA + 2x buffer exceeded → Commissioner notified
 *
 * Escalation emails are sent via NotificationService.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EscalationService {

    private final ComplaintRepository complaintRepository;
    private final EscalationHistoryRepository escalationHistoryRepository;
    private final NotificationService notificationService;

    // Configurable authority contacts — in a real system these come from config/DB
    private static final String SENIOR_OFFICER_EMAIL   = "senior-officer@smartcity.gov";
    private static final String DEPT_HEAD_EMAIL        = "dept-head@smartcity.gov";
    private static final String COMMISSIONER_EMAIL     = "commissioner@smartcity.gov";

    @Scheduled(fixedDelayString = "1800000") // every 30 minutes
    @Transactional
    public void runEscalationCheck() {
        LocalDateTime now = LocalDateTime.now();
        List<Complaint> overdueComplaints = complaintRepository.findOverdueForEscalation(now);

        log.info("Escalation check: {} overdue complaints found", overdueComplaints.size());

        for (Complaint complaint : overdueComplaints) {
            try {
                escalate(complaint, now);
            } catch (Exception e) {
                log.error("Failed to escalate complaint {}: {}", complaint.getComplaintCode(), e.getMessage());
            }
        }
    }

    private void escalate(Complaint complaint, LocalDateTime now) {
        int currentLevel = complaint.getEscalationLevel();
        int nextLevel = currentLevel + 1;

        String escalatedTo;
        String reason;

        switch (nextLevel) {
            case 1 -> {
                escalatedTo = SENIOR_OFFICER_EMAIL;
                reason = String.format("SLA deadline breached. Complaint %s has been unresolved for more than the allowed time.",
                        complaint.getComplaintCode());
            }
            case 2 -> {
                escalatedTo = DEPT_HEAD_EMAIL;
                reason = String.format("Complaint %s remains unresolved after Level 1 escalation. Escalating to Department Head.",
                        complaint.getComplaintCode());
            }
            case 3 -> {
                escalatedTo = COMMISSIONER_EMAIL;
                reason = String.format("Critical escalation: Complaint %s remains unresolved despite Level 2 escalation. Escalating to Municipal Commissioner.",
                        complaint.getComplaintCode());
            }
            default -> {
                log.warn("Complaint {} already at max escalation level", complaint.getComplaintCode());
                return;
            }
        }

        // Record escalation history
        escalationHistoryRepository.save(EscalationHistory.builder()
                .complaint(complaint)
                .escalationLevel(nextLevel)
                .escalatedTo(escalatedTo)
                .reason(reason)
                .build());

        // Update complaint escalation level
        complaint.setEscalationLevel(nextLevel);
        complaintRepository.save(complaint);

        // Send notifications
        notificationService.notifyEscalation(complaint, nextLevel, escalatedTo);

        log.info("Escalated complaint {} to level {} ({})", complaint.getComplaintCode(), nextLevel, escalatedTo);
    }
}
