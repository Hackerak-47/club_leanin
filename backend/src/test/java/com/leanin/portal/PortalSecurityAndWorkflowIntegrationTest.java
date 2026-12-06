package com.leanin.portal;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.leanin.portal.auth.CookieUtil;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PortalSecurityAndWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void unauthenticatedRequestsAreRejectedWith401() throws Exception {
        mockMvc.perform(get("/api/v1/domains"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/admin/analytics/overview"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void fullRbacDomainIsolationResourceUploadQueryAndNotificationFlow() throws Exception {
        // 1. Login as seeded Admin
        Cookie[] adminCookies = loginAndGetCookies("admin@test.leanin.org", "TestAdminPassword123!");

        // 2. Create two domains: Web Dev & AIML
        String webDomainName = "Test Web Development";
        String aimlDomainName = "Test AI & ML";
        UUID webDomainId = createDomain(adminCookies, webDomainName, "pink-brand");
        UUID aimlDomainId = createDomain(adminCookies, aimlDomainName, "blue-accent");

        // 3. Create two students: Alice (assigned only to Web Dev) & Bob (assigned only to AIML)
        UUID aliceId = createStudent(adminCookies, "alice@learner.mit.edu", "Alice Sharma", "220911001", "StudentPass1!", webDomainId);
        UUID bobId = createStudent(adminCookies, "bob@learner.mit.edu", "Bob Nair", "220911002", "StudentPass1!", aimlDomainId);

        assertThat(aliceId).isNotNull();
        assertThat(bobId).isNotNull();

        // 4. Admin creates a folder in Web Dev and uploads a valid PDF
        UUID folderId = createFolder(adminCookies, webDomainId, "Week 1: React Basics", 1);
        byte[] pdfBytes = "%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF".getBytes(StandardCharsets.US_ASCII);
        MockMultipartFile pdfFile = new MockMultipartFile("file", "week1.pdf", "application/pdf", pdfBytes);

        MvcResult uploadResult = mockMvc.perform(multipart("/api/v1/admin/domains/" + webDomainId + "/resources/upload")
                .file(pdfFile)
                .param("folderId", folderId.toString())
                .param("title", "React Hooks Slides")
                .param("weekNumber", "1")
                .cookie(adminCookies))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.resourceType").value("PDF"))
            .andReturn();

        UUID resourceId = UUID.fromString(objectMapper.readTree(uploadResult.getResponse().getContentAsString()).get("id").asText());

        // 5. Login as Alice (STUDENT)
        Cookie[] aliceCookies = loginAndGetCookies("alice@learner.mit.edu", "StudentPass1!");

        // Alice CANNOT hit admin endpoints -> 403
        mockMvc.perform(get("/api/v1/admin/analytics/overview").cookie(aliceCookies))
            .andExpect(status().isForbidden());

        // Alice CAN list her assigned domain and NOT see AIML
        mockMvc.perform(get("/api/v1/domains").cookie(aliceCookies))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].name").value(webDomainName));

        // Alice CANNOT browse AIML folders or resources -> 403
        mockMvc.perform(get("/api/v1/domains/" + aimlDomainId + "/folders").cookie(aliceCookies))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/domains/" + aimlDomainId + "/resources").cookie(aliceCookies))
            .andExpect(status().isForbidden());

        // Alice CAN get a signed download URL for Web Dev resource and fetch it
        MvcResult accessRes = mockMvc.perform(get("/api/v1/resources/" + resourceId + "/access-url")
                .cookie(aliceCookies))
            .andExpect(status().isOk())
            .andReturn();
        String signedUrl = objectMapper.readTree(accessRes.getResponse().getContentAsString()).get("url").asText();
        mockMvc.perform(get(signedUrl))
            .andExpect(status().isOk());

        // 6. Alice submits a query in Web Dev
        MvcResult queryRes = mockMvc.perform(post("/api/v1/queries")
                .cookie(aliceCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "domainId", webDomainId,
                    "resourceId", resourceId,
                    "subject", "Clarification on useEffect",
                    "body", "Should cleanup run before unmount?"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("OPEN"))
            .andReturn();

        UUID queryId = UUID.fromString(objectMapper.readTree(queryRes.getResponse().getContentAsString()).get("id").asText());

        // 7. Bob CANNOT read or reply to Alice's private query -> 403
        Cookie[] bobCookies = loginAndGetCookies("bob@learner.mit.edu", "StudentPass1!");
        mockMvc.perform(get("/api/v1/queries/" + queryId).cookie(bobCookies))
            .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/queries/" + queryId + "/replies")
                .cookie(bobCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("message", "Sneaky reply"))))
            .andExpect(status().isForbidden());

        // 8. Admin replies and resolves Alice's query
        mockMvc.perform(post("/api/v1/queries/" + queryId + "/replies")
                .cookie(adminCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("message", "Yes, return a cleanup function from useEffect."))))
            .andExpect(status().isCreated());

        mockMvc.perform(patch("/api/v1/admin/queries/" + queryId + "/status")
                .cookie(adminCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", "RESOLVED"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("RESOLVED"));

        // 9. Alice sees unread notifications (new resource + reply + resolved)
        mockMvc.perform(get("/api/v1/notifications").cookie(aliceCookies))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unreadCount").value(3));

        // 10. Admin analytics reflects recorded download & resolved query
        mockMvc.perform(get("/api/v1/admin/analytics/overview").cookie(adminCookies))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.downloadsLast30Days").value(1))
            .andExpect(jsonPath("$.resolvedQueries").value(1));
    }

    private Cookie[] loginAndGetCookies(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
            .andExpect(status().isOk())
            .andReturn();
        Cookie accessCookie = result.getResponse().getCookie(CookieUtil.ACCESS_COOKIE);
        assertThat(accessCookie).isNotNull();
        return new Cookie[]{accessCookie};
    }

    private UUID createDomain(Cookie[] adminCookies, String name, String accentColor) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/admin/domains")
                .cookie(adminCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", name,
                    "description", name + " track",
                    "accentColor", accentColor
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return UUID.fromString(json.get("id").asText());
    }

    private UUID createStudent(
        Cookie[] adminCookies,
        String email,
        String fullName,
        String regNo,
        String password,
        UUID domainId
    ) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/admin/users")
                .cookie(adminCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", email,
                    "fullName", fullName,
                    "registrationNumber", regNo,
                    "password", password,
                    "role", "STUDENT",
                    "mustChangePassword", false,
                    "domainIds", new UUID[]{domainId}
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        return UUID.fromString(objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText());
    }

    private UUID createFolder(Cookie[] adminCookies, UUID domainId, String name, int week) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/admin/domains/" + domainId + "/folders")
                .cookie(adminCookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", name,
                    "weekNumber", week,
                    "sortOrder", 1
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        return UUID.fromString(objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText());
    }
}
