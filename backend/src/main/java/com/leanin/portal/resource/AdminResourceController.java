package com.leanin.portal.resource;

import com.leanin.portal.auth.UserPrincipal;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminResourceController {

    private final ResourceService resourceService;

    public AdminResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @PostMapping(value = "/domains/{domainId}/resources/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ResourceDto uploadFile(
        @PathVariable UUID domainId,
        @RequestParam UUID folderId,
        @RequestParam String title,
        @RequestParam(required = false) String description,
        @RequestParam(required = false) Integer weekNumber,
        @RequestParam(defaultValue = "true") boolean published,
        @RequestParam("file") MultipartFile file,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return resourceService.uploadFileResource(
            domainId,
            folderId,
            title,
            description,
            weekNumber,
            published,
            file,
            principal.getId()
        );
    }

    @PostMapping("/domains/{domainId}/resources/links")
    @ResponseStatus(HttpStatus.CREATED)
    public ResourceDto createLink(
        @PathVariable UUID domainId,
        @Valid @RequestBody CreateLinkResourceRequest request,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return resourceService.createLinkResource(domainId, request, principal.getId());
    }

    @PatchMapping("/resources/{resourceId}")
    public ResourceDto updateResource(
        @PathVariable UUID resourceId,
        @Valid @RequestBody UpdateResourceRequest request
    ) {
        return resourceService.updateResource(resourceId, request);
    }

    @DeleteMapping("/resources/{resourceId}")
    public ResponseEntity<Void> deleteResource(@PathVariable UUID resourceId) {
        resourceService.deleteResource(resourceId);
        return ResponseEntity.noContent().build();
    }
}
