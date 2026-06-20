package com.smartcity.grievance.util;

import com.smartcity.grievance.dto.complaint.ComplaintResponse;
import com.smartcity.grievance.dto.complaint.EscalationHistoryResponse;
import com.smartcity.grievance.dto.complaint.StatusHistoryResponse;
import com.smartcity.grievance.entity.Complaint;
import com.smartcity.grievance.entity.ComplaintStatus;
import com.smartcity.grievance.entity.EscalationHistory;
import com.smartcity.grievance.entity.ComplaintStatusHistory;

import java.time.LocalDateTime;

public final class ComplaintMapper {

    private ComplaintMapper() {}

    public static ComplaintResponse toResponse(Complaint c) {
        boolean slaBreached = c.getSlaDeadline() != null
                && LocalDateTime.now().isAfter(c.getSlaDeadline())
                && c.getStatus() != ComplaintStatus.RESOLVED
                && c.getStatus() != ComplaintStatus.CLOSED;

        return ComplaintResponse.builder()
                .id(c.getId())
                .complaintCode(c.getComplaintCode())
                .title(c.getTitle())
                .description(c.getDescription())
                .category(c.getCategory())
                .aiCategory(c.getAiCategory())
                .aiCategoryDisplayName(c.getAiCategory() != null ? c.getAiCategory().getDisplayName() : null)
                .aiConfidence(c.getAiConfidence())
                .aiKeywords(c.getAiKeywords())
                .aiSentiment(c.getAiSentiment())
                .priority(c.getPriority())
                .escalationLevel(c.getEscalationLevel())
                .location(c.getLocation())
                .latitude(c.getLatitude())
                .longitude(c.getLongitude())
                .ward(c.getWard())
                .imageUrl(c.getImageUrl())
                .resolutionImageUrl(c.getResolutionImageUrl())
                .resolutionRemark(c.getResolutionRemark())
                .status(c.getStatus())
                .slaDeadline(c.getSlaDeadline())
                .slaBreached(slaBreached)
                .userId(c.getUser() != null ? c.getUser().getId() : null)
                .userName(c.getUser() != null ? c.getUser().getName() : null)
                .departmentId(c.getDepartment() != null ? c.getDepartment().getId() : null)
                .departmentName(c.getDepartment() != null ? c.getDepartment().getName() : null)
                .assignedOfficerId(c.getAssignedOfficer() != null ? c.getAssignedOfficer().getId() : null)
                .assignedOfficerName(c.getAssignedOfficer() != null ? c.getAssignedOfficer().getName() : null)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }

    public static StatusHistoryResponse toHistoryResponse(ComplaintStatusHistory h) {
        return StatusHistoryResponse.builder()
                .id(h.getId())
                .oldStatus(h.getOldStatus())
                .newStatus(h.getNewStatus())
                .remarks(h.getRemarks())
                .updatedByName(h.getUpdatedBy() != null ? h.getUpdatedBy().getName() : null)
                .timestamp(h.getTimestamp())
                .build();
    }

    public static EscalationHistoryResponse toEscalationResponse(EscalationHistory e) {
        return EscalationHistoryResponse.builder()
                .id(e.getId())
                .escalationLevel(e.getEscalationLevel())
                .escalatedTo(e.getEscalatedTo())
                .reason(e.getReason())
                .escalationTime(e.getEscalationTime())
                .build();
    }
}
