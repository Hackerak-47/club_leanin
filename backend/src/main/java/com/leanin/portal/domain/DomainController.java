package com.leanin.portal.domain;

import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.user.Role;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/domains")
public class DomainController {

    private final DomainService domainService;
    private final DomainAccessService domainAccessService;
    private final FolderService folderService;

    public DomainController(
        DomainService domainService,
        DomainAccessService domainAccessService,
        FolderService folderService
    ) {
        this.domainService = domainService;
        this.domainAccessService = domainAccessService;
        this.folderService = folderService;
    }

    @GetMapping
    public List<DomainDto> listMyDomains(@AuthenticationPrincipal UserPrincipal principal) {
        return domainService.listForUser(principal);
    }

    @GetMapping("/{domainId}")
    public DomainDto getDomain(
        @PathVariable UUID domainId,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        Domain domain = domainAccessService.requireDomainAccess(principal, domainId);
        return domainService.getDomainDto(domain, principal.getRole() == Role.ADMIN);
    }

    @GetMapping("/{domainId}/folders")
    public List<FolderDto> getFolders(
        @PathVariable UUID domainId,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        domainAccessService.requireDomainAccess(principal, domainId);
        return folderService.getFolderTree(domainId);
    }
}
