package com.leanin.portal.resource;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ResourceRepository extends JpaRepository<Resource, UUID> {

    long countByDomainId(UUID domainId);

    long countByDomainIdAndPublishedTrue(UUID domainId);

    @Query("""
        SELECT r FROM Resource r
        WHERE r.domainId = :domainId
          AND (:includeUnpublished = true OR r.published = true)
          AND (:folderId IS NULL OR r.folderId = :folderId)
          AND (:week IS NULL OR r.weekNumber = :week)
          AND (:type IS NULL OR r.resourceType = :type)
          AND (:q IS NULL OR :q = ''
               OR LOWER(r.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(r.description, '')) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(r.originalFilename, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY COALESCE(r.weekNumber, 999) ASC, r.createdAt DESC
    """)
    List<Resource> findByDomainWithFilters(
        @Param("domainId") UUID domainId,
        @Param("includeUnpublished") boolean includeUnpublished,
        @Param("folderId") UUID folderId,
        @Param("week") Integer week,
        @Param("type") ResourceType type,
        @Param("q") String q
    );

    @Query("""
        SELECT r FROM Resource r
        WHERE r.domainId IN :domainIds
          AND (:includeUnpublished = true OR r.published = true)
          AND (:type IS NULL OR r.resourceType = :type)
          AND (:q IS NULL OR :q = ''
               OR LOWER(r.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(r.description, '')) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(r.originalFilename, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY r.createdAt DESC
    """)
    List<Resource> searchAcrossDomains(
        @Param("domainIds") List<UUID> domainIds,
        @Param("includeUnpublished") boolean includeUnpublished,
        @Param("type") ResourceType type,
        @Param("q") String q
    );
}
