package com.leanin.portal.query;

import com.leanin.portal.auth.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/queries")
@PreAuthorize("hasRole('ADMIN')")
public class AdminQueryController {

    private final QueryService queryService;

    public AdminQueryController(QueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping
    public List<QueryDto> listAll(
        @RequestParam(required = false) UUID domainId,
        @RequestParam(required = false) QueryStatus status
    ) {
        return queryService.listAllQueriesForAdmin(domainId, status);
    }

    @PatchMapping("/{queryId}/status")
    public QueryDto updateStatus(
        @PathVariable UUID queryId,
        @Valid @RequestBody UpdateQueryStatusRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return queryService.updateStatus(queryId, request.status(), principal.getId());
    }
}
