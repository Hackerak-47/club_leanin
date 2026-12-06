package com.leanin.portal.domain;

import com.leanin.portal.auth.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/domains")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDomainController {

    private final DomainService domainService;

    public AdminDomainController(DomainService domainService) {
        this.domainService = domainService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DomainDto createDomain(
        @Valid @RequestBody CreateDomainRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return domainService.createDomain(request, principal.getId());
    }

    @PatchMapping("/{domainId}")
    public DomainDto updateDomain(
        @PathVariable UUID domainId,
        @Valid @RequestBody UpdateDomainRequest request
    ) {
        return domainService.updateDomain(domainId, request);
    }

    @DeleteMapping("/{domainId}")
    public ResponseEntity<Void> deleteDomain(@PathVariable UUID domainId) {
        domainService.deleteDomain(domainId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{domainId}/students")
    public List<DomainMemberDto> listMembers(@PathVariable UUID domainId) {
        return domainService.listMembers(domainId);
    }

    @PostMapping("/{domainId}/students")
    public List<DomainMemberDto> assignStudents(
        @PathVariable UUID domainId,
        @Valid @RequestBody AssignStudentsRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return domainService.assignStudents(domainId, request.studentIds(), principal.getId());
    }

    @DeleteMapping("/{domainId}/students/{studentId}")
    public ResponseEntity<Void> removeStudent(@PathVariable UUID domainId, @PathVariable UUID studentId) {
        domainService.removeStudent(domainId, studentId);
        return ResponseEntity.noContent().build();
    }
}
