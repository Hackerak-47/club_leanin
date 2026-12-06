package com.leanin.portal.query;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateQueryRequest(
    @NotNull UUID domainId,
    UUID resourceId,
    @NotBlank @Size(min = 3, max = 200) String subject,
    @NotBlank @Size(min = 5, max = 4000) String body
) {}
