package com.leanin.portal.analytics;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, UUID> {

    long countByEventTypeAndCreatedAtAfter(ActivityEventType eventType, Instant since);

    long countByDomainIdAndEventTypeAndCreatedAtAfter(UUID domainId, ActivityEventType eventType, Instant since);

    @Query("SELECT COUNT(DISTINCT a.userId) FROM ActivityLog a WHERE a.createdAt > :since")
    long countDistinctActiveUsersSince(@Param("since") Instant since);

    @Query("SELECT COUNT(DISTINCT a.userId) FROM ActivityLog a WHERE a.domainId = :domainId AND a.createdAt > :since")
    long countDistinctActiveUsersInDomainSince(@Param("domainId") UUID domainId, @Param("since") Instant since);

    List<ActivityLog> findByCreatedAtAfter(Instant since);

    List<ActivityLog> findByDomainIdAndCreatedAtAfter(UUID domainId, Instant since);
}
