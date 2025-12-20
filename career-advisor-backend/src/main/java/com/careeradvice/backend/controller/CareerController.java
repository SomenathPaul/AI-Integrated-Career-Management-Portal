package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.CareerPredictionRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.CareerRecommendationResponse;
import com.careeradvice.backend.service.CareerRecommendationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/career")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CareerController {

    private static final Logger log = LoggerFactory.getLogger(CareerController.class);

    private final CareerRecommendationService careerService;

    @Value("${ml.api.url:http://localhost:5000/api}")
    private String mlApiUrl;

    private final RestTemplate restTemplate;

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> checkMLHealth() {
        boolean isHealthy = careerService.checkMLServiceHealth();
        return ResponseEntity.ok(
            ApiResponse.success(Map.of("ml_service_healthy", isHealthy))
        );
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<String>>> getAllCareers() {
        List<String> careers = careerService.getAllCareers();
        return ResponseEntity.ok(ApiResponse.success(careers));
    }

    @PostMapping("/predict")
    public ResponseEntity<ApiResponse<CareerRecommendationResponse>> predictCareer(
            @Valid @RequestBody CareerPredictionRequest request,
            Authentication authentication) {
        try {
            CareerRecommendationResponse recommendation =
                careerService.getCareerRecommendation(request);
            return ResponseEntity.ok(
                ApiResponse.success("Career prediction successful", recommendation)
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Career prediction failed: " + e.getMessage()));
        }
    }


    @PostMapping("/skill-gap")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSkillGap(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        try {
            log.info("🎯 Skill-gap request: career={}, skills={}",
                    request.get("career_name"), request.get("current_skills"));

            String flaskUrl = mlApiUrl + "/skill-gap";
            log.info("🔗 Forwarding to Flask: {}", flaskUrl);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            log.debug("📤 Sending payload: {}", request);
            ResponseEntity<Map> response = restTemplate.postForEntity(flaskUrl, entity, Map.class);

            log.info("✅ Flask response: status={}, body={}",
                    response.getStatusCode(), response.getBody());
            return ResponseEntity.ok(ApiResponse.success(response.getBody()));

        } catch (Exception e) {
            log.error("❌ Skill-gap ERROR: {}", e.getMessage(), e);  // ✅ FULL STACK TRACE
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Skill gap analysis failed: " + e.getMessage()));
        }
    }


    @PostMapping("/learning-resources")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLearningResources(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        try {
            String flaskUrl = mlApiUrl + "/learning-resources";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(flaskUrl, entity, Map.class);

            return ResponseEntity.ok(ApiResponse.success(response.getBody()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Learning resources failed: " + e.getMessage()));
        }
    }

    @PostMapping("/salary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalaryPrediction(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        try {
            String flaskUrl = mlApiUrl + "/salary-prediction";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(flaskUrl, entity, Map.class);

            return ResponseEntity.ok(ApiResponse.success(response.getBody()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Salary prediction failed: " + e.getMessage()));
        }
    }

    @PostMapping("/roadmap")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoadmap(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        try {
            String flaskUrl = mlApiUrl + "/roadmap-visualization";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(flaskUrl, entity, Map.class);

            return ResponseEntity.ok(ApiResponse.success(response.getBody()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Roadmap generation failed: " + e.getMessage()));
        }
    }

    @PostMapping("/resume/analyze")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeResume(@RequestBody Map<String, String> request) {
        try {
            String jobDescription = request.get("job_description");
            String resumePdf = request.get("resume_pdf");

            if (jobDescription == null || resumePdf == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Job description and resume PDF required"));
            }

            // Forward to Flask ML service
            Map<String, String> mlRequest = Map.of(
                    "job_description", jobDescription,
                    "resume_pdf", resumePdf
            );

            ResponseEntity<Map> mlResponse = restTemplate.postForEntity(
                    mlApiUrl + "/resume/analyze",
                    mlRequest,
                    Map.class
            );

            Map<String, Object> responseBody = mlResponse.getBody();

            if (responseBody != null && Boolean.TRUE.equals(responseBody.get("success"))) {
                // ✅ FIX: Explicit cast to match method signature
                @SuppressWarnings("unchecked")
                Map<String, Object> analysisData = (Map<String, Object>) responseBody.get("data");
                return ResponseEntity.ok(ApiResponse.success(analysisData));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(ApiResponse.error("ML analysis failed"));
            }

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Resume analysis failed: " + e.getMessage()));
        }
    }

}
