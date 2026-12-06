package com.leanin.portal.analytics;

import java.util.UUID;

public record DomainAnalyticsDto(
    UUID domainId,
    String domainName,
    long assignedStudents,
    long publishedResources,
    long activeStudents30d,
    long views30d,
    long downloads30d,
    long openQueries,
    long resolvedQueries
) {}
