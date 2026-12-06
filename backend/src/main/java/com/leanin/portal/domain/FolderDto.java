package com.leanin.portal.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record FolderDto(
    UUID id,
    UUID domainId,
    UUID parentId,
    String name,
    String description,
    Integer weekNumber,
    int sortOrder,
    Instant createdAt,
    List<FolderDto> children
) {}
