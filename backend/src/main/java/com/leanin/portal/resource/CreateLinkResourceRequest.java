package com.leanin.portal.resource;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateLinkResourceRequest(
    @NotNull UUID folderId,
    @NotBlank @Size(min = 2, max = 200) String title,
    @Size(max = 2000) String description,
    @NotNull ResourceType resourceType,
    @NotBlank String externalUrl,
    Integer weekNumber,
    Boolean published
) {}
