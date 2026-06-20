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
public class AnalyticsOverviewResponse {
    private Map<String, Long> categoryBreakdown;
    private Map<String, Long> wardBreakdown;
    private List<MonthlyTrend> monthlyTrends;
    private Map<String, Long> priorityBreakdown;
    private Map<String, Long> statusBreakdown;
    private List<PublicDashboardResponse.DepartmentStat> departmentPerformance;
    private Double avgResolutionHours;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlyTrend {
        private String month;   // "YYYY-MM"
        private long count;
    }
}
