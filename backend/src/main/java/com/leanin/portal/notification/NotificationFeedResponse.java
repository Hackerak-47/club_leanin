package com.leanin.portal.notification;

import java.util.List;

public record NotificationFeedResponse(
    long unreadCount,
    List<NotificationDto> items
) {}
