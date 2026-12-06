package com.leanin.portal.domain;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public")
public class PublicDomainController {

    private final DomainRepository domainRepository;

    public PublicDomainController(DomainRepository domainRepository) {
        this.domainRepository = domainRepository;
    }

    @GetMapping("/domains")
    public List<PublicDomainDto> listActiveDomains() {
        return domainRepository.findByActiveTrueOrderByNameAsc().stream()
            .map(PublicDomainDto::from)
            .toList();
    }
}
