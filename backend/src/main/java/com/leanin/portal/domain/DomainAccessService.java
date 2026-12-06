package com.leanin.portal.domain;

import com.leanin.portal.auth.UserPrincipal;
import com.leanin.portal.common.ForbiddenException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.user.Role;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DomainAccessService {

    private final DomainRepository domainRepository;
    private final StudentDomainRepository studentDomainRepository;

    public DomainAccessService(DomainRepository domainRepository, StudentDomainRepository studentDomainRepository) {
        this.domainRepository = domainRepository;
        this.studentDomainRepository = studentDomainRepository;
    }

    @Transactional(readOnly = true)
    public Domain requireDomainAccess(UserPrincipal principal, UUID domainId) {
        Domain domain = domainRepository.findById(domainId)
            .orElseThrow(() -> new ResourceNotFoundException("Domain not found"));

        if (principal.getRole() == Role.ADMIN) {
            return domain;
        }

        if (!domain.isActive()) {
            throw new ForbiddenException("This domain is currently archived");
        }

        boolean assigned = studentDomainRepository.existsByStudentIdAndDomainId(principal.getId(), domainId);
        if (!assigned) {
            throw new ForbiddenException("You are not assigned to this learning domain");
        }
        return domain;
    }

    @Transactional(readOnly = true)
    public List<UUID> getAccessibleDomainIds(UserPrincipal principal) {
        if (principal.getRole() == Role.ADMIN) {
            return domainRepository.findAllByOrderByNameAsc().stream().map(Domain::getId).toList();
        }
        return studentDomainRepository.findByStudentId(principal.getId()).stream()
            .map(StudentDomain::getDomainId)
            .toList();
    }
}
