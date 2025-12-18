package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.CareerPredictionRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.CareerRecommendationResponse;
import com.careeradvice.backend.service.CareerRecommendationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/career")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CareerController {

    private final CareerRecommendationService careerService;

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
        String careerName = (String) request.get("careerName");
        List<String> currentSkills = (List<String>) request.get("currentSkills");
        
        Map<String, Object> analysis = careerService.getSkillGapAnalysis(careerName, currentSkills);
        return ResponseEntity.ok(ApiResponse.success(analysis));
    }

    @PostMapping("/learning-resources")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLearningResources(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        List<String> skills = (List<String>) request.get("skills");
        
        Map<String, Object> resources = careerService.getLearningResources(skills);
        return ResponseEntity.ok(ApiResponse.success(resources));
    }

    @PostMapping("/salary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalaryPrediction(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        String careerName = (String) request.get("careerName");
        int skillsCount = (int) request.getOrDefault("skillsCount", 0);
        int experienceYears = (int) request.getOrDefault("experienceYears", 0);
        
        Map<String, Object> salary = careerService.getSalaryPrediction(
            careerName, skillsCount, experienceYears
        );
        return ResponseEntity.ok(ApiResponse.success(salary));
    }

    @PostMapping("/roadmap")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoadmap(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        String careerName = (String) request.get("careerName");
        List<String> currentSkills = (List<String>) request.get("currentSkills");
        
        Map<String, Object> roadmap = careerService.getRoadmap(careerName, currentSkills);
        return ResponseEntity.ok(ApiResponse.success(roadmap));
    }
}
