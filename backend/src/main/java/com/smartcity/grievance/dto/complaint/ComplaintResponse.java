package com.smartcity.grievance.dto.complaint;

import com.smartcity.grievance.entity.AiCategory;
import com.smartcity.grievance.entity.ComplaintStatus;
import com.smartcity.grievance.entity.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComplaintResponse {
    private Long id;
    private String complaintCode;
    private String title;
    private String description;
    private String category;
    // AI fields
    private AiCategory aiCategory;
    private String aiCategoryDisplayName;
    private BigDecimal aiConfidence;
    private String aiKeywords;
    private String aiSentiment;
    private Priority priority;
    private Integer escalationLevel;
    // Location
    private String location;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String ward;
    // Images
    private String imageUrl;
    private String resolutionImageUrl;
    private String resolutionRemark;
    // Status & SLA
    private ComplaintStatus status;
    private LocalDateTime slaDeadline;
    private boolean slaBreached;
    // Relations
    private Long userId;
    private String userName;
    private Long departmentId;
    private String departmentName;
    private Long assignedOfficerId;
    private String assignedOfficerName;
    // Timestamps
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
