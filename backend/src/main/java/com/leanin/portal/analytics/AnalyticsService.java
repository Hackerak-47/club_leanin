package com.leanin.portal.analytics;

import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.domain.StudentDomainRepository;
import com.leanin.portal.query.QueryStatus;
import com.leanin.portal.query.StudentQueryRepository;
import com.leanin.portal.resource.Resource;
import com.leanin.portal.resource.ResourceRepository;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.UserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnalyticsService {

    private final UserRepository userRepository;
    private final DomainRepository domainRepository;
    private final StudentDomainRepository studentDomainRepository;
    private final ResourceRepository resourceRepository;
    private final StudentQueryRepository queryRepository;
    private final ActivityLogRepository activityLogRepository;

    public AnalyticsService(
        UserRepository userRepository,
        DomainRepository domainRepository,
        StudentDomainRepository studentDomainRepository,
        ResourceRepository resourceRepository,
        StudentQueryRepository queryRepository,
        ActivityLogRepository activityLogRepository
    ) {
        this.userRepository = userRepository;
        this.domainRepository = domainRepository;
        this.studentDomainRepository = studentDomainRepository;
        this.resourceRepository = resourceRepository;
        this.queryRepository = queryRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsOverviewDto getOverview() {
        Instant now = Instant.now();
        Instant sevenDaysAgo = now.minus(7, ChronoUnit.DAYS);
        Instant thirtyDaysAgo = now.minus(30, ChronoUnit.DAYS);

        long totalStudents = userRepository.countByRoleAndActiveTrue(Role.STUDENT);
        long totalDomains = domainRepository.countByActiveTrue();
        long totalResources = resourceRepository.count();
        long active7d = activityLogRepository.countDistinctActiveUsersSince(sevenDaysAgo);
        long views30d = activityLogRepository.countByEventTypeAndCreatedAtAfter(ActivityEventType.RESOURCE_VIEW, thirtyDaysAgo);
        long downloads30d = activityLogRepository.countByEventTypeAndCreatedAtAfter(ActivityEventType.RESOURCE_DOWNLOAD, thirtyDaysAgo);
        long openQueries = queryRepository.countByStatus(QueryStatus.OPEN);
        long resolvedQueries = queryRepository.countByStatus(QueryStatus.RESOLVED);

        List<Domain> domains = domainRepository.findAllByOrderByNameAsc();
        Map<UUID, String> domainNames = new HashMap<>();
        domains.forEach(d -> domainNames.put(d.getId(), d.getName()));

        List<AnalyticsOverviewDto.DomainEngagementRow> domainRows = domains.stream()
            .map(d -> {
                long students = studentDomainRepository.countByDomainId(d.getId());
                long resCount = resourceRepository.countByDomainId(d.getId());
                long views = activityLogRepository.countByDomainIdAndEventTypeAndCreatedAtAfter(
                    d.getId(), ActivityEventType.RESOURCE_VIEW, thirtyDaysAgo);
                long dls = activityLogRepository.countByDomainIdAndEventTypeAndCreatedAtAfter(
                    d.getId(), ActivityEventType.RESOURCE_DOWNLOAD, thirtyDaysAgo);
                long dOpen = queryRepository.countByDomainIdAndStatus(d.getId(), QueryStatus.OPEN);
                return new AnalyticsOverviewDto.DomainEngagementRow(
                    d.getId(), d.getName(), students, resCount, views + dls, dOpen
                );
            })
            .toList();

        List<ActivityLog> recentLogs = activityLogRepository.findByCreatedAtAfter(thirtyDaysAgo);
        Map<UUID, Long> resourceHits = new HashMap<>();
        for (ActivityLog log : recentLogs) {
            if (log.getResourceId() != null &&
                (log.getEventType() == ActivityEventType.RESOURCE_VIEW || log.getEventType() == ActivityEventType.RESOURCE_DOWNLOAD)) {
                resourceHits.merge(log.getResourceId(), 1L, Long::sum);
            }
        }

        List<AnalyticsOverviewDto.TopResourceRow> topResources = resourceHits.entrySet().stream()
            .sorted(Map.Entry.<UUID, Long>comparingByValue(Comparator.reverseOrder()))
            .limit(8)
            .map(entry -> {
                Resource res = resourceRepository.findById(entry.getKey()).orElse(null);
                if (res == null) {
                    return null;
                }
                return new AnalyticsOverviewDto.TopResourceRow(
                    res.getId(),
                    res.getTitle(),
                    domainNames.getOrDefault(res.getDomainId(), "Domain"),
                    entry.getValue()
                );
            })
            .filter(r -> r != null)
            .toList();

        return new AnalyticsOverviewDto(
            totalStudents,
            totalDomains,
            totalResources,
            active7d,
            views30d,
            downloads30d,
            openQueries,
            resolvedQueries,
            domainRows,
            topResources
        );
    }

    @Transactional(readOnly = true)
    public DomainAnalyticsDto getDomainAnalytics(UUID domainId) {
        Domain domain = domainRepository.findById(domainId)
            .orElseThrow(() -> new ResourceNotFoundException("Domain not found"));
        Instant thirtyDaysAgo = Instant.now().minus(30, ChronoUnit.DAYS);

        return new DomainAnalyticsDto(
            domain.getId(),
            domain.getName(),
            studentDomainRepository.countByDomainId(domainId),
            resourceRepository.countByDomainIdAndPublishedTrue(domainId),
            activityLogRepository.countDistinctActiveUsersInDomainSince(domainId, thirtyDaysAgo),
            activityLogRepository.countByDomainIdAndEventTypeAndCreatedAtAfter(
                domainId, ActivityEventType.RESOURCE_VIEW, thirtyDaysAgo),
            activityLogRepository.countByDomainIdAndEventTypeAndCreatedAtAfter(
                domainId, ActivityEventType.RESOURCE_DOWNLOAD, thirtyDaysAgo),
            queryRepository.countByDomainIdAndStatus(domainId, QueryStatus.OPEN),
            queryRepository.countByDomainIdAndStatus(domainId, QueryStatus.RESOLVED)
        );
    }
}
