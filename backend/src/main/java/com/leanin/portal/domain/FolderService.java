package com.leanin.portal.domain;

import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ResourceNotFoundException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FolderService {

    private final FolderRepository folderRepository;
    private final DomainRepository domainRepository;

    public FolderService(FolderRepository folderRepository, DomainRepository domainRepository) {
        this.folderRepository = folderRepository;
        this.domainRepository = domainRepository;
    }

    @Transactional(readOnly = true)
    public List<FolderDto> getFolderTree(UUID domainId) {
        List<Folder> folders = folderRepository.findByDomainIdOrderBySortOrderAscNameAsc(domainId);
        Map<UUID, List<Folder>> byParent = new LinkedHashMap<>();
        List<Folder> roots = new ArrayList<>();

        for (Folder f : folders) {
            if (f.getParentId() == null) {
                roots.add(f);
            } else {
                byParent.computeIfAbsent(f.getParentId(), k -> new ArrayList<>()).add(f);
            }
        }

        return roots.stream()
            .map(root -> buildNode(root, byParent))
            .toList();
    }

    @Transactional
    public FolderDto createFolder(UUID domainId, CreateFolderRequest request, UUID adminId) {
        if (!domainRepository.existsById(domainId)) {
            throw new ResourceNotFoundException("Domain not found");
        }

        if (request.parentId() != null) {
            Folder parent = folderRepository.findById(request.parentId())
                .orElseThrow(() -> new ResourceNotFoundException("Parent folder not found"));
            if (!Objects.equals(parent.getDomainId(), domainId)) {
                throw new BadRequestException("Parent folder belongs to a different domain");
            }
        }

        Folder folder = new Folder();
        folder.setDomainId(domainId);
        folder.setParentId(request.parentId());
        folder.setName(request.name().trim());
        folder.setDescription(request.description() != null ? request.description().trim() : null);
        folder.setWeekNumber(request.weekNumber());
        folder.setSortOrder(request.sortOrder() != null ? request.sortOrder() : 0);
        folder.setCreatedBy(adminId);

        Folder saved = folderRepository.save(folder);
        return toFlatDto(saved);
    }

    @Transactional
    public FolderDto updateFolder(UUID folderId, UpdateFolderRequest request) {
        Folder folder = folderRepository.findById(folderId)
            .orElseThrow(() -> new ResourceNotFoundException("Folder not found"));

        if (Boolean.TRUE.equals(request.moveToRoot())) {
            folder.setParentId(null);
        } else if (request.parentId() != null) {
            if (Objects.equals(request.parentId(), folderId)) {
                throw new BadRequestException("A folder cannot be its own parent");
            }
            Folder newParent = folderRepository.findById(request.parentId())
                .orElseThrow(() -> new ResourceNotFoundException("Target parent folder not found"));
            if (!Objects.equals(newParent.getDomainId(), folder.getDomainId())) {
                throw new BadRequestException("Cannot move folder to a different domain");
            }
            ensureNoCycle(folderId, newParent);
            folder.setParentId(newParent.getId());
        }

        if (request.name() != null && !request.name().isBlank()) {
            folder.setName(request.name().trim());
        }
        if (request.description() != null) {
            folder.setDescription(request.description().trim());
        }
        if (request.weekNumber() != null) {
            folder.setWeekNumber(request.weekNumber());
        }
        if (request.sortOrder() != null) {
            folder.setSortOrder(request.sortOrder());
        }

        return toFlatDto(folderRepository.save(folder));
    }

    @Transactional
    public void deleteFolder(UUID folderId) {
        Folder folder = folderRepository.findById(folderId)
            .orElseThrow(() -> new ResourceNotFoundException("Folder not found"));
        folderRepository.delete(folder);
    }

    private void ensureNoCycle(UUID movingFolderId, Folder candidateParent) {
        UUID cursor = candidateParent.getParentId();
        while (cursor != null) {
            if (Objects.equals(cursor, movingFolderId)) {
                throw new BadRequestException("Cannot move a folder inside its own subfolder");
            }
            cursor = folderRepository.findById(cursor).map(Folder::getParentId).orElse(null);
        }
    }

    private FolderDto buildNode(Folder folder, Map<UUID, List<Folder>> byParent) {
        List<FolderDto> children = byParent.getOrDefault(folder.getId(), List.of()).stream()
            .map(child -> buildNode(child, byParent))
            .toList();
        return new FolderDto(
            folder.getId(),
            folder.getDomainId(),
            folder.getParentId(),
            folder.getName(),
            folder.getDescription(),
            folder.getWeekNumber(),
            folder.getSortOrder(),
            folder.getCreatedAt(),
            children
        );
    }

    private FolderDto toFlatDto(Folder folder) {
        return new FolderDto(
            folder.getId(),
            folder.getDomainId(),
            folder.getParentId(),
            folder.getName(),
            folder.getDescription(),
            folder.getWeekNumber(),
            folder.getSortOrder(),
            folder.getCreatedAt(),
            List.of()
        );
    }
}
