package com.leanin.portal.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DomainRepository extends JpaRepository<Domain, UUID> {
    boolean existsByNameIgnoreCase(String name);
    boolean existsBySlugIgnoreCase(String slug);
    Optional<Domain> findBySlugIgnoreCase(String slug);
    List<Domain> findAllByOrderByNameAsc();
    List<Domain> findByActiveTrueOrderByNameAsc();
    long countByActiveTrue();
}
