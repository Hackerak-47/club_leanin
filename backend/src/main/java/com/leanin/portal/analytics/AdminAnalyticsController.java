package com.leanin.portal.analytics;

import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/analytics")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public AnalyticsOverviewDto getOverview() {
        return analyticsService.getOverview();
    }

    @GetMapping("/domains/{domainId}")
    public DomainAnalyticsDto getDomainAnalytics(@PathVariable UUID domainId) {
        return analyticsService.getDomainAnalytics(domainId);
    }
}
