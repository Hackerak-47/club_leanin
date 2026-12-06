package com.leanin.portal.auth;

import com.leanin.portal.config.AppProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class CookieUtil {

    public static final String ACCESS_COOKIE = "leanin_access_token";
    public static final String REFRESH_COOKIE = "leanin_refresh_token";

    private final AppProperties properties;

    public CookieUtil(AppProperties properties) {
        this.properties = properties;
    }

    public void addAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        ResponseCookie accessCookie = ResponseCookie.from(ACCESS_COOKIE, accessToken)
            .httpOnly(true)
            .secure(properties.cookie().secure())
            .sameSite(properties.cookie().sameSite())
            .path("/api")
            .maxAge(Duration.ofMinutes(properties.jwt().accessTtlMinutes()))
            .build();

        ResponseCookie refreshCookie = ResponseCookie.from(REFRESH_COOKIE, refreshToken)
            .httpOnly(true)
            .secure(properties.cookie().secure())
            .sameSite(properties.cookie().sameSite())
            .path("/api/v1/auth")
            .maxAge(Duration.ofDays(properties.jwt().refreshTtlDays()))
            .build();

        response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
    }

    public void clearAuthCookies(HttpServletResponse response) {
        ResponseCookie clearAccess = ResponseCookie.from(ACCESS_COOKIE, "")
            .httpOnly(true)
            .secure(properties.cookie().secure())
            .sameSite(properties.cookie().sameSite())
            .path("/api")
            .maxAge(0)
            .build();

        ResponseCookie clearRefresh = ResponseCookie.from(REFRESH_COOKIE, "")
            .httpOnly(true)
            .secure(properties.cookie().secure())
            .sameSite(properties.cookie().sameSite())
            .path("/api/v1/auth")
            .maxAge(0)
            .build();

        response.addHeader(HttpHeaders.SET_COOKIE, clearAccess.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, clearRefresh.toString());
    }

    public String extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
