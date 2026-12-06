package com.leanin.portal.resource;

import java.time.Instant;

public record ResourceAccessResponse(
    String url,
    Instant expiresAt,
    ResourceType resourceType,
    String mimeType,
    String filename
) {}
