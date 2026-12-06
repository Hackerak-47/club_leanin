package com.leanin.portal.notification;

import com.leanin.portal.config.AppProperties;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserRepository;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final AppProperties properties;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final RestClient restClient;

    public EmailService(
        AppProperties properties,
        NotificationRepository notificationRepository,
        UserRepository userRepository,
        RestClient restClient
    ) {
        this.properties = properties;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.restClient = restClient;
    }

    @Async("notificationExecutor")
    @Transactional
    public void dispatchPendingEmailsAsync() {
        processPendingBatch();
    }

    @Scheduled(fixedDelay = 60_000L)
    @Transactional
    public void processPendingBatch() {
        List<Notification> pending = notificationRepository.findTop50ByEmailStatusOrderByCreatedAtAsc(EmailStatus.PENDING);
        if (pending.isEmpty()) {
            return;
        }

        if (!properties.email().enabled() || properties.email().apiKey() == null || properties.email().apiKey().isBlank()) {
            for (Notification n : pending) {
                n.setEmailStatus(EmailStatus.SKIPPED);
            }
            notificationRepository.saveAll(pending);
            return;
        }

        for (Notification n : pending) {
            User recipient = userRepository.findById(n.getRecipientId()).orElse(null);
            if (recipient == null || !recipient.isActive()) {
                n.setEmailStatus(EmailStatus.SKIPPED);
                continue;
            }
            try {
                sendViaResend(recipient.getEmail(), n.getTitle(), n.getMessage());
                n.setEmailStatus(EmailStatus.SENT);
            } catch (Exception ex) {
                log.warn("Failed to send email notification {}: {}", n.getId(), ex.getMessage());
                n.setEmailStatus(EmailStatus.FAILED);
            }
        }
        notificationRepository.saveAll(pending);
    }

    private void sendViaResend(String toEmail, String subject, String textBody) {
        Map<String, Object> payload = Map.of(
            "from", properties.email().fromAddress(),
            "to", List.of(toEmail),
            "subject", "[Lean In MIT Manipal] " + subject,
            "text", textBody
        );

        restClient.post()
            .uri("https://api.resend.com/emails")
            .header("Authorization", "Bearer " + properties.email().apiKey())
            .contentType(MediaType.APPLICATION_JSON)
            .body(payload)
            .retrieve()
            .toBodilessEntity();
    }
}
