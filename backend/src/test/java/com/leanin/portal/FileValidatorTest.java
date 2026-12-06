package com.leanin.portal;

import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.config.AppProperties;
import com.leanin.portal.resource.FileValidator;
import com.leanin.portal.resource.ResourceType;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FileValidatorTest {

    private final FileValidator validator = new FileValidator(
        new AppProperties(
            new AppProperties.Cors(List.of("http://localhost:5173")),
            new AppProperties.Jwt("secret", 15, 7),
            new AppProperties.Cookie(false, "Lax"),
            new AppProperties.R2(false, "", "", "", "", 90, "./tmp"),
            new AppProperties.Upload(1024 * 1024),
            new AppProperties.Email(false, "resend", "", ""),
            new AppProperties.Seed("", "", "")
        )
    );

    @Test
    void acceptsValidPdfByMagicBytes() {
        byte[] pdfBytes = "%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF".getBytes(StandardCharsets.US_ASCII);
        MockMultipartFile file = new MockMultipartFile("file", "../Week 1 Notes.pdf", "application/pdf", pdfBytes);

        FileValidator.ValidatedFile result = validator.validateUpload(file);
        assertThat(result.sanitizedFilename()).isEqualTo("Week_1_Notes.pdf");
        assertThat(result.mimeType()).isEqualTo("application/pdf");
        assertThat(result.resourceType()).isEqualTo(ResourceType.PDF);
    }

    @Test
    void rejectsSpoofedHtmlDisguisedAsPdf() {
        byte[] htmlBytes = "<html><body><script>alert(1)</script></body></html>".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile spoofed = new MockMultipartFile("file", "evil.pdf", "application/pdf", htmlBytes);

        assertThatThrownBy(() -> validator.validateUpload(spoofed))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("does not match extension");
    }

    @Test
    void rejectsDisallowedExecutableExtension() {
        MockMultipartFile exe = new MockMultipartFile("file", "malware.exe", "application/octet-stream", new byte[]{0x4D, 0x5A});

        assertThatThrownBy(() -> validator.validateUpload(exe))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("not permitted");
    }

    @Test
    void rejectsOversizedFile() {
        byte[] big = new byte[1024 * 1024 + 10];
        MockMultipartFile file = new MockMultipartFile("file", "big.pdf", "application/pdf", big);

        assertThatThrownBy(() -> validator.validateUpload(file))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("exceeds maximum");
    }

    @Test
    void validatesExternalUrlsAndBlocksJavascriptScheme() {
        assertThat(validator.validateExternalUrl("https://youtube.com/watch?v=123"))
            .isEqualTo("https://youtube.com/watch?v=123");

        assertThatThrownBy(() -> validator.validateExternalUrl("javascript:alert(1)"))
            .isInstanceOf(BadRequestException.class);
    }
}
