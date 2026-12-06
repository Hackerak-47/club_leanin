package com.leanin.portal.domain;

import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ConflictException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.resource.ResourceRepository;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserRepository;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DomainService {

    private final DomainRepository domainRepository;
    private final StudentDomainRepository studentDomainRepository;
    private final FolderRepository folderRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public DomainService(
        DomainRepository domainRepository,
        StudentDomainRepository studentDomainRepository,
        FolderRepository folderRepository,
        ResourceRepository resourceRepository,
        UserRepository userRepository
    ) {
        this.domainRepository = domainRepository;
        this.studentDomainRepository = studentDomainRepository;
        this.folderRepository = folderRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<DomainDto> listForUser(UserPrincipal principal) {
        if (principal.getRole() == Role.ADMIN) {
            return domainRepository.findAllByOrderByNameAsc().stream()
                .map(d -> toDto(d, true))
                .toList();
        }
        List<UUID> assignedIds = studentDomainRepository.findByStudentId(principal.getId()).stream()
            .map(StudentDomain::getDomainId)
            .toList();
        if (assignedIds.isEmpty()) {
            return List.of();
        }
        return domainRepository.findAllById(assignedIds).stream()
            .filter(Domain::isActive)
            .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
            .map(d -> toDto(d, false))
            .toList();
    }

    @Transactional(readOnly = true)
    public DomainDto getDomainDto(Domain domain, boolean includeUnpublished) {
        return toDto(domain, includeUnpublished);
    }

    @Transactional
    public DomainDto createDomain(CreateDomainRequest request, UUID adminId) {
        String name = request.name().trim();
        if (domainRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Domain name already exists");
        }
        String slug = toSlug(name);
        if (domainRepository.existsBySlugIgnoreCase(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 6);
        }

        Domain domain = new Domain();
        domain.setName(name);
        domain.setSlug(slug);
        domain.setDescription(request.description() != null ? request.description().trim() : null);
        domain.setAccentColor(
            request.accentColor() != null && !request.accentColor().isBlank()
                ? request.accentColor().trim()
                : "pink-brand"
        );
        domain.setActive(true);
        domain.setCreatedBy(adminId);

        Domain saved = domainRepository.save(domain);
        return toDto(saved, true);
    }

    @Transactional
    public DomainDto updateDomain(UUID domainId, UpdateDomainRequest request) {
        Domain domain = domainRepository.findById(domainId)
            .orElseThrow(() -> new ResourceNotFoundException("Domain not found"));

        if (request.name() != null && !request.name().isBlank()) {
            String newName = request.name().trim();
            if (!newName.equalsIgnoreCase(domain.getName()) && domainRepository.existsByNameIgnoreCase(newName)) {
                throw new ConflictException("Domain name already exists");
            }
            domain.setName(newName);
        }
        if (request.description() != null) {
            domain.setDescription(request.description().trim());
        }
        if (request.accentColor() != null && !request.accentColor().isBlank()) {
            domain.setAccentColor(request.accentColor().trim());
        }
        if (request.active() != null) {
            domain.setActive(request.active());
        }

        return toDto(domainRepository.save(domain), true);
    }

    @Transactional
    public void deleteDomain(UUID domainId) {
        Domain domain = domainRepository.findById(domainId)
            .orElseThrow(() -> new ResourceNotFoundException("Domain not found"));
        domainRepository.delete(domain);
    }

    @Transactional(readOnly = true)
    public List<DomainMemberDto> listMembers(UUID domainId) {
        if (!domainRepository.existsById(domainId)) {
            throw new ResourceNotFoundException("Domain not found");
        }
        List<StudentDomain> assignments = studentDomainRepository.findByDomainId(domainId);
        return assignments.stream()
            .map(sd -> {
                User user = userRepository.findById(sd.getStudentId()).orElse(null);
                if (user == null) {
                    return null;
                }
                return new DomainMemberDto(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRegistrationNumber(),
                    sd.getAssignedAt()
                );
            })
            .filter(m -> m != null)
            .toList();
    }

    @Transactional
    public List<DomainMemberDto> assignStudents(UUID domainId, List<UUID> studentIds, UUID adminId) {
        if (!domainRepository.existsById(domainId)) {
            throw new ResourceNotFoundException("Domain not found");
        }
        for (UUID studentId : studentIds.stream().distinct().toList()) {
            User user = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
            if (user.getRole() != Role.STUDENT) {
                throw new BadRequestException("Only users with STUDENT role can be assigned to a domain");
            }
            if (!studentDomainRepository.existsByStudentIdAndDomainId(studentId, domainId)) {
                StudentDomain sd = new StudentDomain();
                sd.setStudentId(studentId);
                sd.setDomainId(domainId);
                sd.setAssignedBy(adminId);
                studentDomainRepository.save(sd);
            }
        }
        return listMembers(domainId);
    }

    @Transactional
    public void removeStudent(UUID domainId, UUID studentId) {
        if (!domainRepository.existsById(domainId)) {
            throw new ResourceNotFoundException("Domain not found");
        }
        studentDomainRepository.deleteByStudentIdAndDomainId(studentId, domainId);
    }

    private DomainDto toDto(Domain domain, boolean includeUnpublished) {
        long students = studentDomainRepository.countByDomainId(domain.getId());
        long folders = folderRepository.countByDomainId(domain.getId());
        long resources = includeUnpublished
            ? resourceRepository.countByDomainId(domain.getId())
            : resourceRepository.countByDomainIdAndPublishedTrue(domain.getId());
        return new DomainDto(
            domain.getId(),
            domain.getName(),
            domain.getSlug(),
            domain.getDescription(),
            domain.getAccentColor(),
            domain.isActive(),
            students,
            folders,
            resources,
            domain.getCreatedAt()
        );
    }

    private String toSlug(String input) {
        String slug = input.toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
        return slug.isEmpty() ? "domain" : slug;
    }
}
