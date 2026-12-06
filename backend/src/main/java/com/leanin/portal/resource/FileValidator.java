package com.leanin.portal.resource;

import com.leanin.portal.common.BadRequestException;
import com.leanin.portal.config.AppProperties;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.apache.tika.Tika;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class FileValidator {

    private static final Tika TIKA = new Tika();

    private static final Map<String, Set<String>> ALLOWED_EXTENSION_MIMES = Map.ofEntries(
        Map.entry("pdf", Set.of("application/pdf")),
        Map.entry("ppt", Set.of("application/vnd.ms-powerpoint", "application/x-tika-msoffice")),
        Map.entry("pptx", Set.of(
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/x-tika-ooxml",
            "application/zip"
        )),
        Map.entry("doc", Set.of("application/msword", "application/x-tika-msoffice")),
        Map.entry("docx", Set.of(
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/x-tika-ooxml",
            "application/zip"
        )),
        Map.entry("txt", Set.of("text/plain")),
        Map.entry("md", Set.of("text/plain", "text/markdown", "text/x-web-markdown")),
        Map.entry("csv", Set.of("text/plain", "text/csv")),
        Map.entry("zip", Set.of("application/zip", "application/x-zip-compressed")),
        Map.entry("png", Set.of("image/png")),
        Map.entry("jpg", Set.of("image/jpeg")),
        Map.entry("jpeg", Set.of("image/jpeg")),
        Map.entry("mp4", Set.of("video/mp4", "application/mp4"))
    );

    private final long maxBytes;

    public FileValidator(AppProperties properties) {
        this.maxBytes = properties.upload() != null ? properties.upload().maxBytes() : 26_214_400L;
    }

    public ValidatedFile validateUpload(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        if (file.getSize() > maxBytes) {
            throw new BadRequestException("File exceeds maximum allowed size of " + (maxBytes / (1024 * 1024)) + " MB");
        }

        String originalName = sanitizeFilename(file.getOriginalFilename());
        String ext = extractExtension(originalName);
        Set<String> allowedMimes = ALLOWED_EXTENSION_MIMES.get(ext);
        if (allowedMimes == null) {
            throw new BadRequestException("File type '." + ext + "' is not permitted");
        }

        String detectedMime;
        try (InputStream is = file.getInputStream()) {
            detectedMime = TIKA.detect(is, originalName);
        } catch (IOException ex) {
            throw new BadRequestException("Unable to inspect uploaded file");
        }

        String normalizedMime = detectedMime.toLowerCase(Locale.ROOT).split(";")[0].trim();
        if (!allowedMimes.contains(normalizedMime)) {
            throw new BadRequestException(
                "File content (" + normalizedMime + ") does not match extension '." + ext + "'"
            );
        }

        ResourceType inferredType = switch (ext) {
            case "pdf" -> ResourceType.PDF;
            case "ppt", "pptx" -> ResourceType.PPT;
            default -> ResourceType.OTHER_FILE;
        };

        return new ValidatedFile(originalName, normalizedMime, file.getSize(), inferredType);
    }

    public String validateExternalUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new BadRequestException("URL is required");
        }
        String trimmed = rawUrl.trim();
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.ROOT) : "";
            if (!scheme.equals("http") && !scheme.equals("https")) {
                throw new BadRequestException("Only http:// or https:// URLs are permitted");
            }
            if (uri.getHost() == null || uri.getHost().isBlank()) {
                throw new BadRequestException("URL must include a valid host");
            }
            return uri.toString();
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Malformed URL");
        }
    }

    public String sanitizeFilename(String filename) {
        if (filename == null || filename.isBlank()) {
            throw new BadRequestException("Filename is required");
        }
        String base = filename.replace("\\", "/");
        int slashIdx = base.lastIndexOf('/');
        if (slashIdx >= 0) {
            base = base.substring(slashIdx + 1);
        }
        String sanitized = base.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (sanitized.isBlank() || sanitized.startsWith(".")) {
            throw new BadRequestException("Invalid filename");
        }
        return sanitized;
    }

    private String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot <= 0 || dot == filename.length() - 1) {
            throw new BadRequestException("File must have a valid extension");
        }
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    public record ValidatedFile(
        String sanitizedFilename,
        String mimeType,
        long sizeBytes,
        ResourceType resourceType
    ) {}
}
