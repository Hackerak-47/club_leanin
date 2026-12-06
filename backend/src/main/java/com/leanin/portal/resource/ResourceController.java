package com.leanin.portal.resource;

import com.leanin.portal.auth.UserPrincipal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping("/domains/{domainId}/resources")
    public List<ResourceDto> listDomainResources(
        @PathVariable UUID domainId,
        @RequestParam(required = false) UUID folderId,
        @RequestParam(required = false) Integer week,
        @RequestParam(required = false) ResourceType type,
        @RequestParam(required = false) String q,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return resourceService.listDomainResources(principal, domainId, folderId, week, type, q);
    }

    @GetMapping("/resources/search")
    public List<ResourceDto> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) UUID domainId,
        @RequestParam(required = false) ResourceType type,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return resourceService.searchResources(principal, q, domainId, type);
    }

    @GetMapping("/resources/{resourceId}/access-url")
    public ResourceAccessResponse getAccessUrl(
        @PathVariable UUID resourceId,
        @RequestParam(defaultValue = "attachment") String disposition,
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return resourceService.getAccessUrl(principal, resourceId, disposition);
    }

    @GetMapping("/resources/{resourceId}/local-download")
    public ResponseEntity<byte[]> localDownload(
        @PathVariable UUID resourceId,
        @RequestParam long expires,
        @RequestParam(defaultValue = "attachment") String disposition,
        @RequestParam String sig
    ) {
        ResourceService.LocalDownloadPayload payload =
            resourceService.readLocalDownload(resourceId, expires, disposition, sig);

        ContentDisposition cd = ("inline".equalsIgnoreCase(disposition)
            ? ContentDisposition.inline()
            : ContentDisposition.attachment())
            .filename(payload.filename())
            .build();

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, cd.toString())
            .contentType(MediaType.parseMediaType(payload.mimeType()))
            .body(payload.bytes());
    }
}
