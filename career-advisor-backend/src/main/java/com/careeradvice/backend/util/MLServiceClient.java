package com.careeradvice.backend.util;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import tools.jackson.databind.ObjectMapper;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class MLServiceClient {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${ml.service.url}")
    private String mlServiceUrl;

    /**
     * Test ML service connection
     */
    public boolean isMLServiceHealthy() {
        try {
            String url = mlServiceUrl + "/api/health";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            log.error("ML Service is not reachable: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Get all available careers from ML service
     */
    public List<String> getAllCareers() {
        try {
            String url = mlServiceUrl + "/api/careers";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (List<String>) response.getBody().get("careers");
            }
            return List.of();
        } catch (Exception e) {
            log.error("Error fetching careers from ML service: {}", e.getMessage());
            throw new RuntimeException("ML Service unavailable");
        }
    }

    /**
     * Get career prediction from ML model
     */
    public Map<String, Object> predictCareer(Map<String, Object> userData) {
        try {
            String url = mlServiceUrl + "/api/predict";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(userData, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                if (Boolean.TRUE.equals(body.get("success"))) {
                    return (Map<String, Object>) body.get("data");
                }
                throw new RuntimeException("ML prediction failed: " + body.get("error"));
            }
            throw new RuntimeException("ML service returned invalid response");
            
        } catch (HttpClientErrorException e) {
            log.error("HTTP error from ML service: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("ML prediction failed: " + e.getMessage());
        } catch (ResourceAccessException e) {
            log.error("ML service is not reachable: {}", e.getMessage());
            throw new RuntimeException("ML Service is not available. Please ensure Flask server is running on port 5000");
        } catch (Exception e) {
            log.error("Unexpected error calling ML service: {}", e.getMessage());
            throw new RuntimeException("ML prediction failed: " + e.getMessage());
        }
    }

    /**
     * Get skill gap analysis from ML service
     */
    public Map<String, Object> analyzeSkillGap(String careerName, List<String> currentSkills) {
        try {
            String url = mlServiceUrl + "/api/skill-gap";
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("career_name", careerName);
            requestBody.put("current_skills", currentSkills);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                if (Boolean.TRUE.equals(body.get("success"))) {
                    return (Map<String, Object>) body.get("data");
                }
            }
            throw new RuntimeException("Skill gap analysis failed");
            
        } catch (Exception e) {
            log.error("Error in skill gap analysis: {}", e.getMessage());
            throw new RuntimeException("Skill gap analysis failed: " + e.getMessage());
        }
    }

    /**
     * Get learning resources for skills
     */
    public Map<String, Object> getLearningResources(List<String> skills) {
        try {
            String url = mlServiceUrl + "/api/learning-resources";
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("skills", skills);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                if (Boolean.TRUE.equals(body.get("success"))) {
                    return (Map<String, Object>) body.get("data");
                }
            }
            return new HashMap<>();
            
        } catch (Exception e) {
            log.error("Error fetching learning resources: {}", e.getMessage());
            return new HashMap<>();
        }
    }

    /**
     * Get salary prediction
     */
    public Map<String, Object> predictSalary(String careerName, int skillsCount, int experienceYears) {
        try {
            String url = mlServiceUrl + "/api/salary-prediction";
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("career_name", careerName);
            requestBody.put("skills_count", skillsCount);
            requestBody.put("experience_years", experienceYears);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                if (Boolean.TRUE.equals(body.get("success"))) {
                    return (Map<String, Object>) body.get("data");
                }
            }
            return new HashMap<>();
            
        } catch (Exception e) {
            log.error("Error predicting salary: {}", e.getMessage());
            return new HashMap<>();
        }
    }

    /**
     * Get roadmap visualization data
     */
    public Map<String, Object> getRoadmapVisualization(String careerName, List<String> currentSkills) {
        try {
            String url = mlServiceUrl + "/api/roadmap-visualization";
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("career_name", careerName);
            requestBody.put("current_skills", currentSkills);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                if (Boolean.TRUE.equals(body.get("success"))) {
                    return (Map<String, Object>) body.get("data");
                }
            }
            return new HashMap<>();
            
        } catch (Exception e) {
            log.error("Error fetching roadmap: {}", e.getMessage());
            return new HashMap<>();
        }
    }
}
