package com.leanin.portal.query;

import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ForbiddenException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainAccessService;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.notification.NotificationService;
import com.leanin.portal.resource.Resource;
import com.leanin.portal.resource.ResourceRepository;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserRepository;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QueryService {

    private final StudentQueryRepository queryRepository;
    private final QueryReplyRepository replyRepository;
    private final DomainAccessService domainAccessService;
    private final DomainRepository domainRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public QueryService(
        StudentQueryRepository queryRepository,
        QueryReplyRepository replyRepository,
        DomainAccessService domainAccessService,
        DomainRepository domainRepository,
        ResourceRepository resourceRepository,
        UserRepository userRepository,
        NotificationService notificationService
    ) {
        this.queryRepository = queryRepository;
        this.replyRepository = replyRepository;
        this.domainAccessService = domainAccessService;
        this.domainRepository = domainRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public QueryDto createQuery(UserPrincipal principal, CreateQueryRequest request) {
        domainAccessService.requireDomainAccess(principal, request.domainId());

        if (request.resourceId() != null) {
            Resource resource = resourceRepository.findById(request.resourceId())
                .orElseThrow(() -> new ResourceNotFoundException("Referenced resource not found"));
            if (!Objects.equals(resource.getDomainId(), request.domainId())) {
                throw new BadRequestException("Referenced resource does not belong to the selected domain");
            }
        }

        StudentQuery query = new StudentQuery();
        query.setStudentId(principal.getId());
        query.setDomainId(request.domainId());
        query.setResourceId(request.resourceId());
        query.setSubject(request.subject().trim());
        query.setBody(request.body().trim());
        query.setStatus(QueryStatus.OPEN);

        StudentQuery saved = queryRepository.save(query);
        return toDto(saved, true);
    }

    @Transactional(readOnly = true)
    public List<QueryDto> listMyQueries(UserPrincipal principal, QueryStatus status) {
        List<StudentQuery> queries = status == null
            ? queryRepository.findByStudentIdOrderByUpdatedAtDesc(principal.getId())
            : queryRepository.findByStudentIdAndStatusOrderByUpdatedAtDesc(principal.getId(), status);

        return queries.stream().map(q -> toDto(q, true)).toList();
    }

    @Transactional(readOnly = true)
    public List<QueryDto> listAllQueriesForAdmin(UUID domainId, QueryStatus status) {
        return queryRepository.findAllFiltered(domainId, status).stream()
            .map(q -> toDto(q, true))
            .toList();
    }

    @Transactional(readOnly = true)
    public QueryDto getQuery(UserPrincipal principal, UUID queryId) {
        StudentQuery query = findOrThrow(queryId);
        enforceQueryOwnershipOrAdmin(principal, query);
        return toDto(query, true);
    }

    @Transactional
    public QueryReplyDto addReply(UserPrincipal principal, UUID queryId, CreateReplyRequest request) {
        StudentQuery query = findOrThrow(queryId);
        enforceQueryOwnershipOrAdmin(principal, query);

        QueryReply reply = new QueryReply();
        reply.setQueryId(query.getId());
        reply.setSenderId(principal.getId());
        reply.setMessage(request.message().trim());
        QueryReply savedReply = replyRepository.save(reply);

        if (principal.getRole() == Role.STUDENT && query.getStatus() == QueryStatus.RESOLVED) {
            query.setStatus(QueryStatus.OPEN);
            query.setResolvedAt(null);
            query.setResolvedBy(null);
        }
        queryRepository.save(query);

        if (principal.getRole() == Role.ADMIN) {
            notificationService.notifyQueryReply(query, savedReply);
        }

        User sender = userRepository.findById(principal.getId()).orElse(null);
        return new QueryReplyDto(
            savedReply.getId(),
            savedReply.getQueryId(),
            savedReply.getSenderId(),
            sender != null ? sender.getFullName() : "User",
            sender != null ? sender.getRole() : principal.getRole(),
            savedReply.getMessage(),
            savedReply.getCreatedAt()
        );
    }

    @Transactional
    public QueryDto updateStatus(UUID queryId, QueryStatus newStatus, UUID adminId) {
        StudentQuery query = findOrThrow(queryId);
        query.setStatus(newStatus);
        if (newStatus == QueryStatus.RESOLVED) {
            query.setResolvedBy(adminId);
            query.setResolvedAt(Instant.now());
        } else {
            query.setResolvedBy(null);
            query.setResolvedAt(null);
        }

        StudentQuery saved = queryRepository.save(query);
        if (newStatus == QueryStatus.RESOLVED) {
            notificationService.notifyQueryResolved(saved);
        }
        return toDto(saved, true);
    }

    private StudentQuery findOrThrow(UUID queryId) {
        return queryRepository.findById(queryId)
            .orElseThrow(() -> new ResourceNotFoundException("Query not found"));
    }

    private void enforceQueryOwnershipOrAdmin(UserPrincipal principal, StudentQuery query) {
        if (principal.getRole() == Role.ADMIN) {
            return;
        }
        if (!Objects.equals(query.getStudentId(), principal.getId())) {
            throw new ForbiddenException("You cannot access another student's query");
        }
    }

    private QueryDto toDto(StudentQuery q, boolean includeReplies) {
        User student = userRepository.findById(q.getStudentId()).orElse(null);
        Domain domain = domainRepository.findById(q.getDomainId()).orElse(null);
        Resource resource = q.getResourceId() != null ? resourceRepository.findById(q.getResourceId()).orElse(null) : null;

        List<QueryReplyDto> replies = includeReplies
            ? replyRepository.findByQueryIdOrderByCreatedAtAsc(q.getId()).stream().map(r -> {
                User sender = userRepository.findById(r.getSenderId()).orElse(null);
                return new QueryReplyDto(
                    r.getId(),
                    r.getQueryId(),
                    r.getSenderId(),
                    sender != null ? sender.getFullName() : "User",
                    sender != null ? sender.getRole() : Role.STUDENT,
                    r.getMessage(),
                    r.getCreatedAt()
                );
            }).toList()
            : List.of();

        return new QueryDto(
            q.getId(),
            q.getStudentId(),
            student != null ? student.getFullName() : "Student",
            student != null ? student.getEmail() : "",
            q.getDomainId(),
            domain != null ? domain.getName() : "Domain",
            q.getResourceId(),
            resource != null ? resource.getTitle() : null,
            q.getSubject(),
            q.getBody(),
            q.getStatus(),
            q.getResolvedAt(),
            q.getCreatedAt(),
            q.getUpdatedAt(),
            replies
        );
    }
}
