package com.leanin.portal.query;

import com.leanin.portal.user.Role;
import java.time.Instant;
import java.util.UUID;

public record QueryReplyDto(
    UUID id,
    UUID queryId,
    UUID senderId,
    String senderName,
    Role senderRole,
    String message,
    Instant createdAt
) {}
