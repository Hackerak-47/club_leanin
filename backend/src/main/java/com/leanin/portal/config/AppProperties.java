package com.leanin.portal.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
    Cors cors,
    Jwt jwt,
    Cookie cookie,
    R2 r2,
    Upload upload,
    Email email,
    Seed seed
) {
    public record Cors(List<String> allowedOrigins) {}

    public record Jwt(String secret, long accessTtlMinutes, long refreshTtlDays) {}

    public record Cookie(boolean secure, String sameSite) {}

    public record R2(
        boolean enabled,
        String endpoint,
        String accessKey,
        String secretKey,
        String bucket,
        long presignTtlSeconds,
        String localFallbackDir
    ) {}

    public record Upload(long maxBytes) {}

    public record Email(boolean enabled, String provider, String apiKey, String fromAddress) {}

    public record Seed(String adminEmail, String adminPassword, String adminName) {}
}
