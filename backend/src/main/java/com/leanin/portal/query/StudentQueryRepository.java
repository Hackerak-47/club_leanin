package com.leanin.portal.query;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentQueryRepository extends JpaRepository<StudentQuery, UUID> {

    List<StudentQuery> findByStudentIdOrderByUpdatedAtDesc(UUID studentId);

    List<StudentQuery> findByStudentIdAndStatusOrderByUpdatedAtDesc(UUID studentId, QueryStatus status);

    @Query("""
        SELECT q FROM StudentQuery q
        WHERE (:domainId IS NULL OR q.domainId = :domainId)
          AND (:status IS NULL OR q.status = :status)
        ORDER BY q.updatedAt DESC
    """)
    List<StudentQuery> findAllFiltered(@Param("domainId") UUID domainId, @Param("status") QueryStatus status);

    long countByStatus(QueryStatus status);

    long countByDomainIdAndStatus(UUID domainId, QueryStatus status);
}
