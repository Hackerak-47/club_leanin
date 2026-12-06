package com.leanin.portal.analytics;

import java.util.List;
import java.util.UUID;

public record AnalyticsOverviewDto(
    long totalActiveStudents,
    long totalActiveDomains,
    long totalResources,
    long activeUsersLast7Days,
    long viewsLast30Days,
    long downloadsLast30Days,
    long openQueries,
    long resolvedQueries,
    List<DomainEngagementRow> domainBreakdown,
    List<TopResourceRow> topResources
) {
    public record DomainEngagementRow(
        UUID domainId,
        String domainName,
        long studentCount,
        long resourceCount,
        long viewsAndDownloads30d,
        long openQueries
    ) {}

    public record TopResourceRow(
        UUID resourceId,
        String title,
        String domainName,
        long accessCount
    ) {}
}
