package com.leanin.portal.query;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateReplyRequest(
    @NotBlank @Size(min = 1, max = 4000) String message
) {}
