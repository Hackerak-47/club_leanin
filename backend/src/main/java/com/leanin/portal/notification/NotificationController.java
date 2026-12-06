package com.leanin.portal.notification;

import com.leanin.portal.auth.UserPrincipal;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public NotificationFeedResponse getMyFeed(@AuthenticationPrincipal UserPrincipal principal) {
        return notificationService.getMyFeed(principal.getId());
    }

    @PatchMapping("/{notificationId}/read")
    public NotificationDto markRead(
        @PathVariable UUID notificationId,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return notificationService.markRead(principal, notificationId);
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal UserPrincipal principal) {
        notificationService.markAllRead(principal.getId());
        return ResponseEntity.noContent().build();
    }
}
