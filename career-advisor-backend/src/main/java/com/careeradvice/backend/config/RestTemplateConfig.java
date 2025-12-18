package com.careeradvice.backend.config;

import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.util.Timeout;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.TimeUnit;

@Configuration
public class RestTemplateConfig {

    @Bean
    public RestTemplate restTemplate() {
        // Configure timeout using Apache HttpClient 5 RequestConfig
        RequestConfig requestConfig = RequestConfig.custom()
                .setResponseTimeout(Timeout.of(30, TimeUnit.SECONDS))
                .setConnectionRequestTimeout(Timeout.of(30, TimeUnit.SECONDS))
                .build();

        // Create HttpClient with custom RequestConfig
        var httpClient = HttpClients.custom()
                .setDefaultRequestConfig(requestConfig)
                .build();

        // Create factory with configured HttpClient
        HttpComponentsClientHttpRequestFactory factory =
                new HttpComponentsClientHttpRequestFactory(httpClient);

        return new RestTemplate(factory);
    }
}
