package com.smartcity.grievance.dto.complaint;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EscalationHistoryResponse {
    private Long id;
    private Integer escalationLevel;
    private String escalatedTo;
    private String reason;
    private LocalDateTime escalationTime;
}
