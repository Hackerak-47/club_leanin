package com.leanin.portal.domain;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.UUID;

public record AssignStudentsRequest(
    @NotEmpty List<UUID> studentIds
) {}
