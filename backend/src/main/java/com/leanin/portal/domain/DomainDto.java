package com.leanin.portal.domain;

import java.time.Instant;
import java.util.UUID;

public record DomainDto(
    UUID id,
    String name,
    String slug,
    String description,
    String accentColor,
    boolean active,
    long studentCount,
    long folderCount,
    long resourceCount,
    Instant createdAt
) {}
