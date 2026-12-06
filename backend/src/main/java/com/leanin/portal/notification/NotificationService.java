package com.leanin.portal.notification;

import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.common.ForbiddenException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.domain.StudentDomain;
import com.leanin.portal.domain.StudentDomainRepository;
import com.leanin.portal.query.QueryReply;
import com.leanin.portal.query.StudentQuery;
import com.leanin.portal.resource.Resource;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserRepository;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final StudentDomainRepository studentDomainRepository;
    private final DomainRepository domainRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public NotificationService(
        NotificationRepository notificationRepository,
        StudentDomainRepository studentDomainRepository,
        DomainRepository domainRepository,
        UserRepository userRepository,
        EmailService emailService
    ) {
        this.notificationRepository = notificationRepository;
        this.studentDomainRepository = studentDomainRepository;
        this.domainRepository = domainRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public NotificationFeedResponse getMyFeed(UUID userId) {
        long unread = notificationRepository.countByRecipientIdAndReadFalse(userId);
        List<NotificationDto> items = notificationRepository.findTop50ByRecipientIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(NotificationDto::from)
            .toList();
        return new NotificationFeedResponse(unread, items);
    }

    @Transactional
    public NotificationDto markRead(UserPrincipal principal, UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!Objects.equals(notification.getRecipientId(), principal.getId())) {
            throw new ForbiddenException("Cannot modify another user's notification");
        }
        notification.setRead(true);
        return NotificationDto.from(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.markAllReadForRecipient(userId);
    }

    @Transactional
    public void notifyDomainNewResource(Resource resource) {
        Domain domain = domainRepository.findById(resource.getDomainId()).orElse(null);
        String domainName = domain != null ? domain.getName() : "your domain";
        List<UUID> studentIds = studentDomainRepository.findByDomainId(resource.getDomainId())
            .stream()
            .map(StudentDomain::getStudentId)
            .distinct()
            .toList();

        if (studentIds.isEmpty()) {
            return;
        }

        List<Notification> batch = studentIds.stream().map(studentId -> {
            Notification n = new Notification();
            n.setRecipientId(studentId);
            n.setType(NotificationType.NEW_RESOURCE);
            n.setTitle("New material in " + domainName);
            n.setMessage("\"" + resource.getTitle() + "\" was uploaded to " + domainName + ".");
            n.setReferenceType("DOMAIN");
            n.setReferenceId(resource.getDomainId());
            n.setEmailStatus(EmailStatus.PENDING);
            return n;
        }).toList();

        notificationRepository.saveAll(batch);
        emailService.dispatchPendingEmailsAsync();
    }

    @Transactional
    public void notifyQueryReply(StudentQuery query, QueryReply reply) {
        Notification n = new Notification();
        n.setRecipientId(query.getStudentId());
        n.setType(NotificationType.QUERY_REPLY);
        n.setTitle("New reply on your query: " + query.getSubject());
        n.setMessage(reply.getMessage().length() > 160
            ? reply.getMessage().substring(0, 157) + "..."
            : reply.getMessage());
        n.setReferenceType("QUERY");
        n.setReferenceId(query.getId());
        n.setEmailStatus(EmailStatus.PENDING);
        notificationRepository.save(n);
        emailService.dispatchPendingEmailsAsync();
    }

    @Transactional
    public void notifyQueryResolved(StudentQuery query) {
        Notification n = new Notification();
        n.setRecipientId(query.getStudentId());
        n.setType(NotificationType.QUERY_RESOLVED);
        n.setTitle("Query marked as resolved");
        n.setMessage("Your query \"" + query.getSubject() + "\" has been marked Resolved.");
        n.setReferenceType("QUERY");
        n.setReferenceId(query.getId());
        n.setEmailStatus(EmailStatus.PENDING);
        notificationRepository.save(n);
        emailService.dispatchPendingEmailsAsync();
    }

    @Transactional
    public int broadcastAnnouncement(BroadcastRequest request) {
        List<UUID> recipientIds;
        if (request.domainId() != null) {
            if (!domainRepository.existsById(request.domainId())) {
                throw new ResourceNotFoundException("Domain not found");
            }
            recipientIds = studentDomainRepository.findByDomainId(request.domainId()).stream()
                .map(StudentDomain::getStudentId)
                .distinct()
                .toList();
        } else {
            recipientIds = userRepository.findByRoleOrderByCreatedAtDesc(Role.STUDENT).stream()
                .filter(User::isActive)
                .map(User::getId)
                .toList();
        }

        if (recipientIds.isEmpty()) {
            return 0;
        }

        EmailStatus initialEmailStatus = Boolean.TRUE.equals(request.sendEmail())
            ? EmailStatus.PENDING
            : EmailStatus.SKIPPED;

        List<Notification> batch = recipientIds.stream().map(recipientId -> {
            Notification n = new Notification();
            n.setRecipientId(recipientId);
            n.setType(NotificationType.ANNOUNCEMENT);
            n.setTitle(request.title().trim());
            n.setMessage(request.message().trim());
            n.setReferenceType(request.domainId() != null ? "DOMAIN" : "ANNOUNCEMENT");
            n.setReferenceId(request.domainId());
            n.setEmailStatus(initialEmailStatus);
            return n;
        }).toList();

        notificationRepository.saveAll(batch);
        if (initialEmailStatus == EmailStatus.PENDING) {
            emailService.dispatchPendingEmailsAsync();
        }
        return batch.size();
    }
}
