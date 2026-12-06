package com.leanin.portal.user;

import com.leanin.portal.auth.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserDto> listUsers(
        @RequestParam(required = false) Role role,
        @RequestParam(required = false) String q
    ) {
        return userService.listUsers(role, q);
    }

    @GetMapping("/{userId}")
    public UserDto getUser(@PathVariable UUID userId) {
        return userService.getUser(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto createUser(
        @Valid @RequestBody CreateUserRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return userService.createUser(request, principal.getId());
    }

    @PatchMapping("/{userId}")
    public UserDto updateUser(
        @PathVariable UUID userId,
        @Valid @RequestBody UpdateUserRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return userService.updateUser(userId, request, principal.getId());
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CsvImportResult importCsv(
        @RequestParam("file") MultipartFile file,
        @RequestParam(required = false) UUID domainId,
        @RequestParam(defaultValue = "LeanIn@2026") String defaultPassword,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return userService.importStudentsCsv(file, domainId, defaultPassword, principal.getId());
    }
}
