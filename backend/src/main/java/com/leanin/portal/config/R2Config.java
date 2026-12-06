package com.leanin.portal.config;

import java.net.URI;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Configuration
public class R2Config {

    @Bean
    @ConditionalOnProperty(prefix = "app.r2", name = "enabled", havingValue = "true")
    public S3Client r2S3Client(AppProperties properties) {
        AppProperties.R2 r2 = properties.r2();
        return S3Client.builder()
            .endpointOverride(URI.create(r2.endpoint()))
            .region(Region.of("auto"))
            .credentialsProvider(StaticCredentialsProvider.create(
                AwsBasicCredentials.create(r2.accessKey(), r2.secretKey())
            ))
            .serviceConfiguration(S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .build())
            .build();
    }

    @Bean
    @ConditionalOnProperty(prefix = "app.r2", name = "enabled", havingValue = "true")
    public S3Presigner r2S3Presigner(AppProperties properties) {
        AppProperties.R2 r2 = properties.r2();
        return S3Presigner.builder()
            .endpointOverride(URI.create(r2.endpoint()))
            .region(Region.of("auto"))
            .credentialsProvider(StaticCredentialsProvider.create(
                AwsBasicCredentials.create(r2.accessKey(), r2.secretKey())
            ))
            .serviceConfiguration(S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .build())
            .build();
    }
}
