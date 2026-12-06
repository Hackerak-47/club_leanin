package com.leanin.portal.auth;

import com.leanin.portal.analytics.ActivityEventType;
import com.leanin.portal.analytics.ActivityLogService;
import com.leanin.portal.common.ApiException;
import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ConflictException;
import com.leanin.portal.config.AppProperties;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.domain.StudentDomain;
import com.leanin.portal.domain.StudentDomainRepository;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserDto;
import com.leanin.portal.user.UserRepository;
import com.leanin.portal.user.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final UserService userService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final DomainRepository domainRepository;
    private final StudentDomainRepository studentDomainRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CookieUtil cookieUtil;
    private final AppProperties properties;
    private final ActivityLogService activityLogService;

    public AuthService(
        UserRepository userRepository,
        UserService userService,
        RefreshTokenRepository refreshTokenRepository,
        DomainRepository domainRepository,
        StudentDomainRepository studentDomainRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        CookieUtil cookieUtil,
        AppProperties properties,
        ActivityLogService activityLogService
    ) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.domainRepository = domainRepository;
        this.studentDomainRepository = studentDomainRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.cookieUtil = cookieUtil;
        this.properties = properties;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public UserDto register(RegisterRequest request, HttpServletResponse response) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }

        var distinctDomainIds = request.domainIds().stream().distinct().toList();
        for (UUID domainId : distinctDomainIds) {
            Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new BadRequestException("Selected domain does not exist"));
            if (!domain.isActive()) {
                throw new BadRequestException("Selected domain '" + domain.getName() + "' is archived");
            }
        }

        User user = new User();
        user.setEmail(email);
        user.setFullName(request.fullName().trim());
        user.setRegistrationNumber(
            request.registrationNumber() != null && !request.registrationNumber().isBlank()
                ? request.registrationNumber().trim()
                : null
        );
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT);
        user.setActive(true);
        user.setMustChangePassword(false);

        User saved = userRepository.save(user);
        for (UUID domainId : distinctDomainIds) {
            StudentDomain sd = new StudentDomain();
            sd.setStudentId(saved.getId());
            sd.setDomainId(domainId);
            studentDomainRepository.save(sd);
        }

        issueTokens(saved, response);
        activityLogService.log(saved.getId(), null, null, ActivityEventType.LOGIN, null);

        return UserDto.from(saved, distinctDomainIds);
    }

    @Transactional
    public UserDto login(LoginRequest request, HttpServletResponse response) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been deactivated");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        issueTokens(user, response);
        activityLogService.log(user.getId(), null, null, ActivityEventType.LOGIN, null);

        return UserDto.from(user, userService.getDomainIdsForUser(user.getId()));
    }

    @Transactional
    public UserDto refresh(HttpServletRequest request, HttpServletResponse response) {
        String rawToken = cookieUtil.extractCookie(request, CookieUtil.REFRESH_COOKIE);
        if (rawToken == null || rawToken.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token missing");
        }

        String hash = sha256Hex(rawToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHash(hash)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (existing.getRevokedAt() != null || existing.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked");
        }

        User user = userRepository.findById(existing.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User no longer exists"));
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account deactivated");
        }

        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);

        issueTokens(user, response);
        return UserDto.from(user, userService.getDomainIdsForUser(user.getId()));
    }

    @Transactional
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        String rawToken = cookieUtil.extractCookie(request, CookieUtil.REFRESH_COOKIE);
        if (rawToken != null && !rawToken.isBlank()) {
            refreshTokenRepository.findByTokenHash(sha256Hex(rawToken)).ifPresent(rt -> {
                rt.setRevokedAt(Instant.now());
                refreshTokenRepository.save(rt);
            });
        }
        cookieUtil.clearAuthCookies(response);
    }

    @Transactional(readOnly = true)
    public UserDto me(UUID userId) {
        return userService.getUser(userId);
    }

    @Transactional
    public UserDto changePassword(UUID userId, ChangePasswordRequest request, HttpServletResponse response) {
        User user = userService.findByIdOrThrow(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BadRequestException("New password must differ from current password");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setMustChangePassword(false);
        User saved = userRepository.save(user);

        refreshTokenRepository.revokeAllActiveForUser(saved.getId(), Instant.now());
        issueTokens(saved, response);

        return UserDto.from(saved, userService.getDomainIdsForUser(saved.getId()));
    }

    private void issueTokens(User user, HttpServletResponse response) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = generateRandomToken();

        RefreshToken entity = new RefreshToken();
        entity.setUserId(user.getId());
        entity.setTokenHash(sha256Hex(rawRefreshToken));
        entity.setExpiresAt(Instant.now().plus(properties.jwt().refreshTtlDays(), ChronoUnit.DAYS));
        refreshTokenRepository.save(entity);

        cookieUtil.addAuthCookies(response, accessToken, rawRefreshToken);
    }

    private String generateRandomToken() {
        byte[] bytes = new byte[48];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
