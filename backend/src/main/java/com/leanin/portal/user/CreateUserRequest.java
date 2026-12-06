package com.leanin.portal.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record CreateUserRequest(
    @NotBlank @Email String email,
    @NotBlank @Size(min = 2, max = 150) String fullName,
    @Size(max = 50) String registrationNumber,
    @NotBlank @Size(min = 8, max = 100) String password,
    @NotNull Role role,
    Boolean mustChangePassword,
    List<UUID> domainIds
) {}
