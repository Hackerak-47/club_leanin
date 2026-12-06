package com.leanin.portal.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record RegisterRequest(
    @NotBlank @Email String email,
    @NotBlank @Size(min = 2, max = 150) String fullName,
    @Size(max = 50) String registrationNumber,
    @NotBlank @Size(min = 8, max = 100) String password,
    @NotEmpty(message = "Select at least one learning domain") List<UUID> domainIds
) {}
