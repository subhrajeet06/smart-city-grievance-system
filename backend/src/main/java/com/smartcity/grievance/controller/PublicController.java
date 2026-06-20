package com.smartcity.grievance.controller;

import com.smartcity.grievance.dto.analytics.AnalyticsOverviewResponse;
import com.smartcity.grievance.dto.analytics.PublicDashboardResponse;
import com.smartcity.grievance.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final AnalyticsService analyticsService;

    /** Unauthenticated transparency dashboard */
    @GetMapping("/dashboard")
    public ResponseEntity<PublicDashboardResponse> getPublicDashboard() {
        return ResponseEntity.ok(analyticsService.getPublicDashboard());
    }
}
