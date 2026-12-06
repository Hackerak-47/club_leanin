package com.leanin.portal.query;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record QueryDto(
    UUID id,
    UUID studentId,
    String studentName,
    String studentEmail,
    UUID domainId,
    String domainName,
    UUID resourceId,
    String resourceTitle,
    String subject,
    String body,
    QueryStatus status,
    Instant resolvedAt,
    Instant createdAt,
    Instant updatedAt,
    List<QueryReplyDto> replies
) {}
