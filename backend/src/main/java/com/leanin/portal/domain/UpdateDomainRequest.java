package com.leanin.portal.domain;

import jakarta.validation.constraints.Size;

public record UpdateDomainRequest(
    @Size(min = 2, max = 120) String name,
    @Size(max = 1000) String description,
    @Size(max = 40) String accentColor,
    Boolean active
) {}
