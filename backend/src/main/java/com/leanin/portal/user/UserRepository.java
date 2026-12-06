package com.leanin.portal.user;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByRole(Role role);

    long countByRoleAndActiveTrue(Role role);

    List<User> findByRoleOrderByCreatedAtDesc(Role role);

    @Query("""
        SELECT u FROM User u
        WHERE (:role IS NULL OR u.role = :role)
          AND (:q IS NULL OR :q = ''
               OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(u.registrationNumber, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY u.createdAt DESC
    """)
    List<User> searchUsers(@Param("role") Role role, @Param("q") String q);
}
