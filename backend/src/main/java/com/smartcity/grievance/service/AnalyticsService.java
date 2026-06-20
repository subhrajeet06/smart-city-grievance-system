package com.smartcity.grievance.service;

import com.smartcity.grievance.dto.analytics.AnalyticsOverviewResponse;
import com.smartcity.grievance.dto.analytics.PublicDashboardResponse;
import com.smartcity.grievance.entity.ComplaintStatus;
import com.smartcity.grievance.entity.Priority;
import com.smartcity.grievance.repository.ComplaintRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ComplaintRepository complaintRepository;

    @Transactional(readOnly = true)
    public PublicDashboardResponse getPublicDashboard() {
        long total     = complaintRepository.countAll();
        long pending   = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED)
                       + complaintRepository.countByStatus(ComplaintStatus.AI_CLASSIFIED);
        long inProg    = complaintRepository.countByStatus(ComplaintStatus.ASSIGNED)
                       + complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved  = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long closed    = complaintRepository.countByStatus(ComplaintStatus.CLOSED);

        double resolutionRate = total > 0
                ? Math.round(((resolved + closed) * 100.0 / total) * 10.0) / 10.0
                : 0.0;

        Double avgHours = complaintRepository.avgResolutionHours();

        // Department stats
        List<PublicDashboardResponse.DepartmentStat> deptStats = complaintRepository.departmentPerformance()
                .stream()
                .map(row -> {
                    String name = (String) row[0];
                    long dTotal = ((Number) row[1]).longValue();
                    long dResolved = ((Number) row[2]).longValue();
                    double rate = dTotal > 0
                            ? Math.round((dResolved * 100.0 / dTotal) * 10.0) / 10.0
                            : 0.0;
                    return PublicDashboardResponse.DepartmentStat.builder()
                            .departmentName(name)
                            .totalComplaints(dTotal)
                            .resolvedComplaints(dResolved)
                            .resolutionRate(rate)
                            .build();
                })
                .collect(Collectors.toList());

        // Category breakdown
        Map<String, Long> categoryBreakdown = complaintRepository.countByAiCategory()
                .stream()
                .collect(Collectors.toMap(
                        row -> row[0] != null ? row[0].toString() : "UNKNOWN",
                        row -> ((Number) row[1]).longValue()
                ));

        // Priority breakdown
        Map<String, Long> priorityBreakdown = new LinkedHashMap<>();
        for (Priority p : Priority.values()) {
            priorityBreakdown.put(p.name(), complaintRepository.countByPriority(p));
        }

        return PublicDashboardResponse.builder()
                .totalComplaints(total)
                .pendingComplaints(pending)
                .inProgressComplaints(inProg)
                .resolvedComplaints(resolved)
                .closedComplaints(closed)
                .resolutionRatePercent(resolutionRate)
                .avgResolutionHours(avgHours)
                .departmentStats(deptStats)
                .categoryBreakdown(categoryBreakdown)
                .priorityBreakdown(priorityBreakdown)
                .build();
    }

    @Transactional(readOnly = true)
    public AnalyticsOverviewResponse getAnalyticsOverview() {
        // Monthly trends for last 12 months
        LocalDateTime twelveMonthsAgo = LocalDateTime.now().minusMonths(12);
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("yyyy-MM");

        List<AnalyticsOverviewResponse.MonthlyTrend> trends = complaintRepository.countByMonth(twelveMonthsAgo)
                .stream()
                .map(row -> {
                    String month = row[0] != null
                            ? ((java.sql.Timestamp) row[0]).toLocalDateTime().format(monthFmt)
                            : "Unknown";
                    long cnt = ((Number) row[1]).longValue();
                    return AnalyticsOverviewResponse.MonthlyTrend.builder()
                            .month(month).count(cnt).build();
                })
                .collect(Collectors.toList());

        // Category breakdown
        Map<String, Long> categoryBreakdown = complaintRepository.countByAiCategory()
                .stream()
                .collect(Collectors.toMap(
                        row -> row[0] != null ? row[0].toString() : "UNKNOWN",
                        row -> ((Number) row[1]).longValue()
                ));

        // Ward breakdown (top 20)
        Map<String, Long> wardBreakdown = complaintRepository.countByWard()
                .stream()
                .limit(20)
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue(),
                        (a, b) -> a, LinkedHashMap::new
                ));

        // Priority breakdown
        Map<String, Long> priorityBreakdown = new LinkedHashMap<>();
        for (Priority p : Priority.values()) {
            priorityBreakdown.put(p.name(), complaintRepository.countByPriority(p));
        }

        // Status breakdown
        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (ComplaintStatus s : ComplaintStatus.values()) {
            statusBreakdown.put(s.name(), complaintRepository.countByStatus(s));
        }

        // Department performance
        List<PublicDashboardResponse.DepartmentStat> deptStats = complaintRepository.departmentPerformance()
                .stream()
                .map(row -> {
                    String name = (String) row[0];
                    long dTotal = ((Number) row[1]).longValue();
                    long dResolved = ((Number) row[2]).longValue();
                    double rate = dTotal > 0
                            ? Math.round((dResolved * 100.0 / dTotal) * 10.0) / 10.0
                            : 0.0;
                    return PublicDashboardResponse.DepartmentStat.builder()
                            .departmentName(name)
                            .totalComplaints(dTotal)
                            .resolvedComplaints(dResolved)
                            .resolutionRate(rate)
                            .build();
                })
                .collect(Collectors.toList());

        return AnalyticsOverviewResponse.builder()
                .categoryBreakdown(categoryBreakdown)
                .wardBreakdown(wardBreakdown)
                .monthlyTrends(trends)
                .priorityBreakdown(priorityBreakdown)
                .statusBreakdown(statusBreakdown)
                .departmentPerformance(deptStats)
                .avgResolutionHours(complaintRepository.avgResolutionHours())
                .build();
    }
}
