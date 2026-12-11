package com.leanin.portal.user;

import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.common.ConflictException;
import com.leanin.portal.common.ResourceNotFoundException;
import com.leanin.portal.domain.Domain;
import com.leanin.portal.domain.DomainRepository;
import com.leanin.portal.domain.StudentDomain;
import com.leanin.portal.domain.StudentDomainRepository;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DomainRepository domainRepository;
    private final StudentDomainRepository studentDomainRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository userRepository,
        DomainRepository domainRepository,
        StudentDomainRepository studentDomainRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.domainRepository = domainRepository;
        this.studentDomainRepository = studentDomainRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserDto> listUsers(Role role, String query) {
        List<User> users = userRepository.searchUsers(role, query == null ? null : query.trim());
        return users.stream()
            .map(u -> UserDto.from(u, getDomainIdsForUser(u.getId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public UserDto getUser(UUID userId) {
        User user = findByIdOrThrow(userId);
        return UserDto.from(user, getDomainIdsForUser(user.getId()));
    }

    @Transactional
    public UserDto createUser(CreateUserRequest request, UUID adminId) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("A user with this email already exists");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setFullName(request.fullName().trim());
        user.setRegistrationNumber(
            request.registrationNumber() != null ? request.registrationNumber().trim() : null
        );
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setActive(true);
        user.setMustChangePassword(Boolean.TRUE.equals(request.mustChangePassword()));

        User saved = userRepository.save(user);
        if (request.domainIds() != null && !request.domainIds().isEmpty()) {
            syncUserDomains(saved, request.domainIds(), adminId);
        }
        return UserDto.from(saved, getDomainIdsForUser(saved.getId()));
    }

    @Transactional
    public UserDto updateUser(UUID userId, UpdateUserRequest request, UUID adminId) {
        User user = findByIdOrThrow(userId);

        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        if (request.registrationNumber() != null) {
            user.setRegistrationNumber(request.registrationNumber().trim());
        }
        if (request.role() != null) {
            user.setRole(request.role());
        }
        if (request.active() != null) {
            user.setActive(request.active());
        }
        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
            user.setMustChangePassword(true);
        }
        if (request.resetMustChangePassword() != null) {
            user.setMustChangePassword(request.resetMustChangePassword());
        }

        User saved = userRepository.save(user);
        if (request.domainIds() != null) {
            syncUserDomains(saved, request.domainIds(), adminId);
        }
        return UserDto.from(saved, getDomainIdsForUser(saved.getId()));
    }

    @Transactional
    public CsvImportResult importStudentsCsv(MultipartFile file, UUID defaultDomainId, String defaultPassword, UUID adminId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("CSV file is required");
        }
        if (defaultPassword == null || defaultPassword.length() < 8) {
            throw new BadRequestException("Default password must be at least 8 characters");
        }

        Domain defaultDomain = null;
        if (defaultDomainId != null) {
            defaultDomain = domainRepository.findById(defaultDomainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found"));
        }

        int created = 0;
        int skipped = 0;
        List<String> errors = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            int rowNum = 0;
            while ((line = reader.readLine()) != null) {
                rowNum++;
                String trimmed = line.trim();
                if (trimmed.isEmpty()) {
                    continue;
                }
                if (rowNum == 1 && trimmed.toLowerCase(Locale.ROOT).startsWith("email,")) {
                    continue; // header row
                }
                String[] parts = trimmed.split(",", -1);
                if (parts.length < 2) {
                    errors.add("Row " + rowNum + ": expected at least email,fullName");
                    skipped++;
                    continue;
                }
                String email = parts[0].trim().toLowerCase(Locale.ROOT);
                String fullName = parts[1].trim();
                String regNo = parts.length >= 3 ? parts[2].trim() : null;

                if (!email.contains("@") || fullName.isEmpty()) {
                    errors.add("Row " + rowNum + ": invalid email or name");
                    skipped++;
                    continue;
                }
                if (userRepository.existsByEmailIgnoreCase(email)) {
                    skipped++;
                    continue;
                }

                User student = new User();
                student.setEmail(email);
                student.setFullName(fullName);
                student.setRegistrationNumber(regNo != null && !regNo.isEmpty() ? regNo : null);
                student.setPasswordHash(passwordEncoder.encode(defaultPassword));
                student.setRole(Role.STUDENT);
                student.setActive(true);
                student.setMustChangePassword(true);
                User saved = userRepository.save(student);

                if (defaultDomain != null) {
                    StudentDomain sd = new StudentDomain();
                    sd.setStudentId(saved.getId());
                    sd.setDomainId(defaultDomain.getId());
                    sd.setAssignedBy(adminId);
                    studentDomainRepository.save(sd);
                }
                created++;
            }
        } catch (IOException ex) {
            throw new BadRequestException("Failed to read CSV file");
        }

        return new CsvImportResult(created, skipped, errors);
    }

    public User findByIdOrThrow(UUID userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public List<UUID> getDomainIdsForUser(UUID userId) {
        return studentDomainRepository.findByStudentId(userId).stream()
            .map(StudentDomain::getDomainId)
            .toList();
    }

    private void syncUserDomains(User user, List<UUID> domainIds, UUID adminId) {
        List<UUID> wanted = domainIds.stream().distinct().toList();
        List<StudentDomain> existing = studentDomainRepository.findByStudentId(user.getId());

        // Remove only what was unticked, so kept assignments are never re-inserted
        studentDomainRepository.deleteAll(
            existing.stream().filter(sd -> !wanted.contains(sd.getDomainId())).toList()
        );

        List<UUID> current = existing.stream().map(StudentDomain::getDomainId).toList();
        for (UUID domainId : wanted) {
            if (current.contains(domainId)) {
                continue;
            }
            if (!domainRepository.existsById(domainId)) {
                throw new ResourceNotFoundException("Domain not found: " + domainId);
            }
            StudentDomain sd = new StudentDomain();
            sd.setStudentId(user.getId());
            sd.setDomainId(domainId);
            sd.setAssignedBy(adminId);
            studentDomainRepository.save(sd);
        }
    }
}