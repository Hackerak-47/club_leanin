package com.leanin.portal.auth;

import com.leanin.portal.config.AppProperties;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.user.Role;
import com.leanin.portal.user.User;
import com.leanin.portal.user.UserRepository;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final DomainRepository domainRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties properties;

    public AdminBootstrapRunner(
        UserRepository userRepository,
        DomainRepository domainRepository,
        PasswordEncoder passwordEncoder,
        AppProperties properties
    ) {
        this.userRepository = userRepository;
        this.domainRepository = domainRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Override
    public void run(ApplicationArguments args) {
        User admin = userRepository.findByRoleOrderByCreatedAtDesc(Role.ADMIN).stream().findFirst().orElse(null);

        if (admin == null) {
            AppProperties.Seed seed = properties.seed();
            if (seed != null && seed.adminEmail() != null && !seed.adminEmail().isBlank()) {
                User newAdmin = new User();
                newAdmin.setEmail(seed.adminEmail().trim().toLowerCase(Locale.ROOT));
                newAdmin.setFullName(seed.adminName() != null ? seed.adminName().trim() : "Lean In Admin");
                newAdmin.setPasswordHash(passwordEncoder.encode(seed.adminPassword()));
                newAdmin.setRole(Role.ADMIN);
                newAdmin.setActive(true);
                newAdmin.setMustChangePassword(false);
                admin = userRepository.save(newAdmin);
                log.info("Bootstrapped initial admin user: {}", admin.getEmail());
            }
        }

        if (domainRepository.count() == 0) {
            List<DomainSeed> defaults = List.of(
                new DomainSeed(
                    "Web Development",
                    "web-development",
                    "Frontend, backend, React, APIs, and full-stack engineering workshops.",
                    "pink-brand"
                ),
                new DomainSeed(
                    "AI & Machine Learning",
                    "ai-machine-learning",
                    "Python, data science, neural networks, and applied ML projects.",
                    "blue-accent"

                )

            );

            for (DomainSeed ds : defaults) {
                Domain domain = new Domain();
                domain.setName(ds.name());
                domain.setSlug(ds.slug());
                domain.setDescription(ds.description());
                domain.setAccentColor(ds.accentColor());
                domain.setActive(true);
                if (admin != null) {
                    domain.setCreatedBy(admin.getId());
                }
                domainRepository.save(domain);
            }
            log.info("Seeded {} default learning domains", defaults.size());
        }
    }

    private record DomainSeed(String name, String slug, String description, String accentColor) {}
}
