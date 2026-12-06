package com.leanin.portal.query;

import com.leanin.portal.auth.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/queries")
public class QueryController {

    private final QueryService queryService;

    public QueryController(QueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping
    public List<QueryDto> listMyQueries(
        @RequestParam(required = false) QueryStatus status,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return queryService.listMyQueries(principal, status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public QueryDto createQuery(
        @Valid @RequestBody CreateQueryRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return queryService.createQuery(principal, request);
    }

    @GetMapping("/{queryId}")
    public QueryDto getQuery(
        @PathVariable UUID queryId,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return queryService.getQuery(principal, queryId);
    }

    @PostMapping("/{queryId}/replies")
    @ResponseStatus(HttpStatus.CREATED)
    public QueryReplyDto addReply(
        @PathVariable UUID queryId,
        @Valid @RequestBody CreateReplyRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return queryService.addReply(principal, queryId, request);
    }
}
