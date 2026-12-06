package com.leanin.portal.query;

import jakarta.validation.constraints.NotNull;

public record UpdateQueryStatusRequest(
    @NotNull QueryStatus status
) {}
