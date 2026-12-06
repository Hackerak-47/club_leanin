package com.leanin.portal.resource;

import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateResourceRequest(
    UUID folderId,
    @Size(min = 2, max = 200) String title,
    @Size(max = 2000) String description,
    Integer weekNumber,
    String externalUrl,
    Boolean published
) {}
