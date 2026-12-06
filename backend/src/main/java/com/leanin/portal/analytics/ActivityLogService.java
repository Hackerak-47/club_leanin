package com.leanin.portal.analytics;

import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public void log(
        UUID userId,
        UUID domainId,
        UUID resourceId,
        ActivityEventType eventType,
        Map<String, Object> metadata
    ) {
        ActivityLog entry = new ActivityLog();
        entry.setUserId(userId);
        entry.setDomainId(domainId);
        entry.setResourceId(resourceId);
        entry.setEventType(eventType);
        entry.setMetadata(metadata);
        activityLogRepository.save(entry);
    }
}
