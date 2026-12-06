package com.leanin.portal.domain;

import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateFolderRequest(
    UUID parentId,
    Boolean moveToRoot,
    @Size(min = 1, max = 150) String name,
    @Size(max = 1000) String description,
    Integer weekNumber,
    Integer sortOrder
) {}
