package com.leanin.portal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentDomainRepository extends JpaRepository<StudentDomain, UUID> {
    boolean existsByStudentIdAndDomainId(UUID studentId, UUID domainId);
    List<StudentDomain> findByStudentId(UUID studentId);
    List<StudentDomain> findByDomainId(UUID domainId);
    long countByDomainId(UUID domainId);
    void deleteByStudentId(UUID studentId);
    void deleteByStudentIdAndDomainId(UUID studentId, UUID domainId);
}
