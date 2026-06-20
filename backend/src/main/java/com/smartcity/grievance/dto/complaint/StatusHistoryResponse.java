package com.smartcity.grievance.dto.complaint;

import com.smartcity.grievance.entity.ComplaintStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatusHistoryResponse {
    private Long id;
    private ComplaintStatus oldStatus;
    private ComplaintStatus newStatus;
    private String remarks;
    private String updatedByName;
    private LocalDateTime timestamp;
}
