package com.leanin.portal.resource;

import com.leanin.portal.common.ApiException;
import com.leanin.portal.config.AppProperties;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.InvalidKeyException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

@Service
public class R2StorageService {

    private static final Logger log = LoggerFactory.getLogger(R2StorageService.class);

    private final AppProperties properties;
    private final Optional<S3Client> s3Client;
    private final Optional<S3Presigner> s3Presigner;

    public R2StorageService(
        AppProperties properties,
        Optional<S3Client> s3Client,
        Optional<S3Presigner> s3Presigner
    ) {
        this.properties = properties;
        this.s3Client = s3Client;
        this.s3Presigner = s3Presigner;
    }

    public String uploadFile(UUID domainId, String sanitizedFilename, String mimeType, MultipartFile file) {
        String storageKey = "domains/" + domainId + "/" + UUID.randomUUID() + "_" + sanitizedFilename;

        if (properties.r2().enabled() && s3Client.isPresent()) {
            try {
                PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(properties.r2().bucket())
                    .key(storageKey)
                    .contentType(mimeType)
                    .contentLength(file.getSize())
                    .build();
                s3Client.get().putObject(putRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
                return storageKey;
            } catch (IOException ex) {
                throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to upload file to Cloudflare R2");
            }
        }

        // Local filesystem fallback when R2 is disabled (local dev / automated tests)
        try {
            Path target = resolveLocalPath(storageKey);
            Files.createDirectories(target.getParent());
            Files.copy(file.getInputStream(), target);
            log.debug("Stored file locally at {}", target);
            return storageKey;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded file locally");
        }
    }

    public void deleteFile(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) {
            return;
        }
        if (properties.r2().enabled() && s3Client.isPresent()) {
            try {
                s3Client.get().deleteObject(DeleteObjectRequest.builder()
                    .bucket(properties.r2().bucket())
                    .key(storageKey)
                    .build());
            } catch (Exception ex) {
                log.warn("Failed to delete R2 object {}: {}", storageKey, ex.getMessage());
            }
            return;
        }
        try {
            Path target = resolveLocalPath(storageKey);
            Files.deleteIfExists(target);
        } catch (IOException ex) {
            log.warn("Failed to delete local object {}: {}", storageKey, ex.getMessage());
        }
    }

    public SignedUrlResult generateAccessUrl(Resource resource, String disposition) {
        long ttl = properties.r2().presignTtlSeconds();
        Instant expiresAt = Instant.now().plusSeconds(ttl);
        String safeDisposition = "inline".equalsIgnoreCase(disposition) ? "inline" : "attachment";
        String filename = resource.getOriginalFilename() != null ? resource.getOriginalFilename() : "download";
        String contentDisposition = safeDisposition + "; filename=\"" + filename.replace("\"", "") + "\"";

        if (properties.r2().enabled() && s3Presigner.isPresent()) {
            GetObjectRequest getReq = GetObjectRequest.builder()
                .bucket(properties.r2().bucket())
                .key(resource.getStorageKey())
                .responseContentDisposition(contentDisposition)
                .responseContentType(resource.getMimeType())
                .build();

            GetObjectPresignRequest presignReq = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofSeconds(ttl))
                .getObjectRequest(getReq)
                .build();

            String url = s3Presigner.get().presignGetObject(presignReq).url().toString();
            return new SignedUrlResult(url, expiresAt);
        }

        // Local signed URL with HMAC expiry verification
        long expEpoch = expiresAt.getEpochSecond();
        String sig = signLocalDownload(resource.getId(), expEpoch, safeDisposition);
        String url = "/api/v1/resources/" + resource.getId()
            + "/local-download?expires=" + expEpoch
            + "&disposition=" + safeDisposition
            + "&sig=" + sig;
        return new SignedUrlResult(url, expiresAt);
    }

    public byte[] readLocalFileVerified(Resource resource, long expiresEpoch, String disposition, String sig) {
        if (Instant.now().getEpochSecond() > expiresEpoch) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Download link has expired");
        }
        String expectedSig = signLocalDownload(resource.getId(), expiresEpoch, disposition);
        if (!MessageDigest.isEqual(
            expectedSig.getBytes(StandardCharsets.UTF_8),
            (sig == null ? "" : sig).getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid download signature");
        }

        try {
            Path path = resolveLocalPath(resource.getStorageKey());
            if (!Files.exists(path)) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Stored file not found");
            }
            return Files.readAllBytes(path);
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read stored file");
        }
    }

    private Path resolveLocalPath(String storageKey) {
        Path base = Path.of(properties.r2().localFallbackDir()).toAbsolutePath().normalize();
        Path resolved = base.resolve(storageKey).normalize();
        if (!resolved.startsWith(base)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid storage path");
        }
        return resolved;
    }

    private String signLocalDownload(UUID resourceId, long expEpoch, String disposition) {
        try {
            String payload = resourceId + ":" + expEpoch + ":" + disposition;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(properties.jwt().secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(raw);
        } catch (NoSuchAlgorithmException | InvalidKeyException ex) {
            throw new IllegalStateException("HMAC signing unavailable", ex);
        }
    }

    public record SignedUrlResult(String url, Instant expiresAt) {}
}
