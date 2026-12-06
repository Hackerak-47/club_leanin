package com.leanin.portal.domain;

import java.util.UUID;

public record PublicDomainDto(
    UUID id,
    String name,
    String slug,
    String description,
    String accentColor
) {
    public static PublicDomainDto from(Domain d) {
        return new PublicDomainDto(
            d.getId(),
            d.getName(),
            d.getSlug(),
            d.getDescription(),
            d.getAccentColor()
        );
    }
}
