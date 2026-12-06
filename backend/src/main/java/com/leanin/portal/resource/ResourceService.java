package com.leanin.portal.resource;

import com.leanin.portal.analytics.ActivityEventType;
import com.leanin.portal.analytics.ActivityLogService;
import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ForbiddenException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.domain.DomainAccessService;
import com.leanin.portal.domain.Folder;
import com.leanin.portal.domain.FolderRepository;
import com.leanin.portal.notification.NotificationService;
import com.leanin.portal.user.Role;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final FolderRepository folderRepository;
    private final DomainAccessService domainAccessService;
    private final FileValidator fileValidator;
    private final R2StorageService r2StorageService;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public ResourceService(
        ResourceRepository resourceRepository,
        FolderRepository folderRepository,
        DomainAccessService domainAccessService,
        FileValidator fileValidator,
        R2StorageService r2StorageService,
        NotificationService notificationService,
        ActivityLogService activityLogService
    ) {
        this.resourceRepository = resourceRepository;
        this.folderRepository = folderRepository;
        this.domainAccessService = domainAccessService;
        this.fileValidator = fileValidator;
        this.r2StorageService = r2StorageService;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public List<ResourceDto> listDomainResources(
        UserPrincipal principal,
        UUID domainId,
        UUID folderId,
        Integer week,
        ResourceType type,
        String q
    ) {
        domainAccessService.requireDomainAccess(principal, domainId);
        boolean includeUnpublished = principal.getRole() == Role.ADMIN;
        String trimmedQ = q != null ? q.trim() : null;
        return resourceRepository.findByDomainWithFilters(domainId, includeUnpublished, folderId, week, type, trimmedQ)
            .stream()
            .map(ResourceDto::from)
            .toList();
    }

    @Transactional
    public List<ResourceDto> searchResources(
        UserPrincipal principal,
        String q,
        UUID domainId,
        ResourceType type
    ) {
        List<UUID> domainIds;
        if (domainId != null) {
            domainAccessService.requireDomainAccess(principal, domainId);
            domainIds = List.of(domainId);
        } else {
            domainIds = domainAccessService.getAccessibleDomainIds(principal);
        }

        if (domainIds.isEmpty()) {
            return List.of();
        }

        String trimmedQ = q != null ? q.trim() : "";
        if (!trimmedQ.isEmpty()) {
            activityLogService.log(principal.getId(), domainId, null, ActivityEventType.SEARCH, Map.of("query", trimmedQ));
        }

        boolean includeUnpublished = principal.getRole() == Role.ADMIN;
        return resourceRepository.searchAcrossDomains(domainIds, includeUnpublished, type, trimmedQ)
            .stream()
            .map(ResourceDto::from)
            .toList();
    }

    @Transactional
    public ResourceAccessResponse getAccessUrl(UserPrincipal principal, UUID resourceId, String disposition) {
        Resource resource = findOrThrow(resourceId);
        domainAccessService.requireDomainAccess(principal, resource.getDomainId());

        if (!resource.isPublished() && principal.getRole() != Role.ADMIN) {
            throw new ForbiddenException("This resource is not currently published");
        }

        ActivityEventType eventType = "inline".equalsIgnoreCase(disposition)
            ? ActivityEventType.RESOURCE_VIEW
            : ActivityEventType.RESOURCE_DOWNLOAD;
        activityLogService.log(principal.getId(), resource.getDomainId(), resource.getId(), eventType, null);

        if (resource.getExternalUrl() != null && !resource.getExternalUrl().isBlank()) {
            return new ResourceAccessResponse(
                resource.getExternalUrl(),
                null,
                resource.getResourceType(),
                resource.getMimeType(),
                resource.getOriginalFilename()
            );
        }

        R2StorageService.SignedUrlResult signed = r2StorageService.generateAccessUrl(resource, disposition);
        return new ResourceAccessResponse(
            signed.url(),
            signed.expiresAt(),
            resource.getResourceType(),
            resource.getMimeType(),
            resource.getOriginalFilename()
        );
    }

    @Transactional(readOnly = true)
    public LocalDownloadPayload readLocalDownload(UUID resourceId, long expiresEpoch, String disposition, String sig) {
        Resource resource = findOrThrow(resourceId);
        byte[] bytes = r2StorageService.readLocalFileVerified(resource, expiresEpoch, disposition, sig);
        return new LocalDownloadPayload(
            bytes,
            resource.getMimeType() != null ? resource.getMimeType() : "application/octet-stream",
            resource.getOriginalFilename() != null ? resource.getOriginalFilename() : "download"
        );
    }

    @Transactional
    public ResourceDto uploadFileResource(
        UUID domainId,
        UUID folderId,
        String title,
        String description,
        Integer weekNumber,
        boolean published,
        MultipartFile file,
        UUID adminId
    ) {
        Folder folder = validateFolderBelongsToDomain(domainId, folderId);
        if (title == null || title.isBlank()) {
            throw new BadRequestException("Title is required");
        }

        FileValidator.ValidatedFile validated = fileValidator.validateUpload(file);
        String storageKey = r2StorageService.uploadFile(domainId, validated.sanitizedFilename(), validated.mimeType(), file);

        Resource resource = new Resource();
        resource.setDomainId(domainId);
        resource.setFolderId(folder.getId());
        resource.setTitle(title.trim());
        resource.setDescription(description != null ? description.trim() : null);
        resource.setResourceType(validated.resourceType());
        resource.setWeekNumber(weekNumber != null ? weekNumber : folder.getWeekNumber());
        resource.setStorageKey(storageKey);
        resource.setOriginalFilename(validated.sanitizedFilename());
        resource.setMimeType(validated.mimeType());
        resource.setFileSizeBytes(validated.sizeBytes());
        resource.setPublished(published);
        resource.setUploadedBy(adminId);

        Resource saved = resourceRepository.save(resource);
        if (saved.isPublished()) {
            notificationService.notifyDomainNewResource(saved);
        }
        return ResourceDto.from(saved);
    }

    @Transactional
    public ResourceDto createLinkResource(UUID domainId, CreateLinkResourceRequest request, UUID adminId) {
        if (request.resourceType() != ResourceType.VIDEO_LINK && request.resourceType() != ResourceType.EXTERNAL_LINK) {
            throw new BadRequestException("Link resources must use VIDEO_LINK or EXTERNAL_LINK type");
        }
        Folder folder = validateFolderBelongsToDomain(domainId, request.folderId());
        String validUrl = fileValidator.validateExternalUrl(request.externalUrl());

        Resource resource = new Resource();
        resource.setDomainId(domainId);
        resource.setFolderId(folder.getId());
        resource.setTitle(request.title().trim());
        resource.setDescription(request.description() != null ? request.description().trim() : null);
        resource.setResourceType(request.resourceType());
        resource.setWeekNumber(request.weekNumber() != null ? request.weekNumber() : folder.getWeekNumber());
        resource.setExternalUrl(validUrl);
        resource.setPublished(request.published() == null || request.published());
        resource.setUploadedBy(adminId);

        Resource saved = resourceRepository.save(resource);
        if (saved.isPublished()) {
            notificationService.notifyDomainNewResource(saved);
        }
        return ResourceDto.from(saved);
    }

    @Transactional
    public ResourceDto updateResource(UUID resourceId, UpdateResourceRequest request) {
        Resource resource = findOrThrow(resourceId);

        if (request.folderId() != null) {
            validateFolderBelongsToDomain(resource.getDomainId(), request.folderId());
            resource.setFolderId(request.folderId());
        }
        if (request.title() != null && !request.title().isBlank()) {
            resource.setTitle(request.title().trim());
        }
        if (request.description() != null) {
            resource.setDescription(request.description().trim());
        }
        if (request.weekNumber() != null) {
            resource.setWeekNumber(request.weekNumber());
        }
        if (request.externalUrl() != null && !request.externalUrl().isBlank()) {
            if (resource.getStorageKey() != null) {
                throw new BadRequestException("Cannot set external URL on a file resource");
            }
            resource.setExternalUrl(fileValidator.validateExternalUrl(request.externalUrl()));
        }
        boolean wasPublished = resource.isPublished();
        if (request.published() != null) {
            resource.setPublished(request.published());
        }

        Resource saved = resourceRepository.save(resource);
        if (!wasPublished && saved.isPublished()) {
            notificationService.notifyDomainNewResource(saved);
        }
        return ResourceDto.from(saved);
    }

    @Transactional
    public void deleteResource(UUID resourceId) {
        Resource resource = findOrThrow(resourceId);
        String storageKey = resource.getStorageKey();
        resourceRepository.delete(resource);
        if (storageKey != null) {
            r2StorageService.deleteFile(storageKey);
        }
    }

    private Resource findOrThrow(UUID id) {
        return resourceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Resource not found"));
    }

    private Folder validateFolderBelongsToDomain(UUID domainId, UUID folderId) {
        Folder folder = folderRepository.findById(folderId)
            .orElseThrow(() -> new ResourceNotFoundException("Folder not found"));
        if (!Objects.equals(folder.getDomainId(), domainId)) {
            throw new BadRequestException("Folder does not belong to the specified domain");
        }
        return folder;
    }

    public record LocalDownloadPayload(byte[] bytes, String mimeType, String filename) {}
}
