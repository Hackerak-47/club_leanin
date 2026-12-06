package com.leanin.portal.user;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UserDto(
    UUID id,
    String email,
    String fullName,
    String registrationNumber,
    Role role,
    boolean active,
    boolean mustChangePassword,
    Instant createdAt,
    List<UUID> domainIds
) {
    public static UserDto from(User user, List<UUID> domainIds) {
        return new UserDto(
            user.getId(),
            user.getEmail(),
            user.getFullName(),
            user.getRegistrationNumber(),
            user.getRole(),
            user.isActive(),
            user.isMustChangePassword(),
            user.getCreatedAt(),
            domainIds
        );
    }
}
