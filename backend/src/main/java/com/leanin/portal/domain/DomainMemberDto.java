package com.leanin.portal.domain;

import java.time.Instant;
import java.util.UUID;

public record DomainMemberDto(
    UUID studentId,
    String fullName,
    String email,
    String registrationNumber,
    Instant assignedAt
) {}
