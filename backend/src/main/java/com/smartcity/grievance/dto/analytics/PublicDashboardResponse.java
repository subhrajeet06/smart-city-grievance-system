package com.smartcity.grievance.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PublicDashboardResponse {
    private long totalComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private long closedComplaints;
    private double resolutionRatePercent;
    private Double avgResolutionHours;
    private List<DepartmentStat> departmentStats;
    private Map<String, Long> categoryBreakdown;
    private Map<String, Long> priorityBreakdown;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DepartmentStat {
        private String departmentName;
        private long totalComplaints;
        private long resolvedComplaints;
        private double resolutionRate;
    }
}
