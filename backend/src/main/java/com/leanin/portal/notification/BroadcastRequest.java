package com.leanin.portal.notification;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record BroadcastRequest(
    UUID domainId,
    @NotBlank @Size(min = 2, max = 200) String title,
    @NotBlank @Size(min = 4, max = 2000) String message,
    Boolean sendEmail
) {}
