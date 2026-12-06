package com.leanin.portal.user;

import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record UpdateUserRequest(
    @Size(min = 2, max = 150) String fullName,
    @Size(max = 50) String registrationNumber,
    Role role,
    Boolean active,
    Boolean resetMustChangePassword,
    @Size(min = 8, max = 100) String newPassword,
    List<UUID> domainIds
) {}
