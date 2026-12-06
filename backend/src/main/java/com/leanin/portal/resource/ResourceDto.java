package com.leanin.portal.resource;

import java.time.Instant;
import java.util.UUID;

public record ResourceDto(
    UUID id,
    UUID domainId,
    UUID folderId,
    String title,
    String description,
    ResourceType resourceType,
    Integer weekNumber,
    String originalFilename,
    String mimeType,
    Long fileSizeBytes,
    String externalUrl,
    boolean published,
    Instant createdAt,
    Instant updatedAt
) {
    public static ResourceDto from(Resource r) {
        return new ResourceDto(
            r.getId(),
            r.getDomainId(),
            r.getFolderId(),
            r.getTitle(),
            r.getDescription(),
            r.getResourceType(),
            r.getWeekNumber(),
            r.getOriginalFilename(),
            r.getMimeType(),
            r.getFileSizeBytes(),
            r.getExternalUrl(),
            r.isPublished(),
            r.getCreatedAt(),
            r.getUpdatedAt()
        );
    }
}
