package com.careeradvice.backend.service;

import com.careeradvice.backend.model.dto.request.CareerPredictionRequest;
import com.careeradvice.backend.model.dto.response.CareerRecommendationResponse;
import com.careeradvice.backend.util.MLServiceClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class CareerRecommendationService {

    private final MLServiceClient mlServiceClient;

    public CareerRecommendationResponse getCareerRecommendation(CareerPredictionRequest request) {
        // Prepare data for ML model
        Map<String, Object> mlRequest = new HashMap<>();
        mlRequest.put("age", request.getAge());
        mlRequest.put("gender", request.getGender());
        mlRequest.put("location", request.getLocation());
        mlRequest.put("education_level", request.getEducationLevel());
        mlRequest.put("stream", request.getStream());
        mlRequest.put("academic_percentage", request.getAcademicPercentage());
        mlRequest.put("career_interest", request.getCareerInterest());
        mlRequest.put("learning_style", request.getLearningStyle());
        mlRequest.put("future_goal", request.getFutureGoal());
        mlRequest.put("tech_domain", request.getTechDomain());
        mlRequest.put("current_skills", request.getCurrentSkills());
        mlRequest.put("experience_years", request.getExperienceYears());

        // Call ML service
        Map<String, Object> mlResponse = mlServiceClient.predictCareer(mlRequest);

        // Map to response DTO
        return CareerRecommendationResponse.builder()
                .topRecommendation((Map<String, Object>) mlResponse.get("top_recommendation"))
                .alternativeCareers((List<Map<String, Object>>) mlResponse.get("alternative_careers"))
                .allPredictions((List<Map<String, Object>>) mlResponse.get("all_predictions"))
                .build();
    }

    public List<String> getAllCareers() {
        return mlServiceClient.getAllCareers();
    }

    public Map<String, Object> getSkillGapAnalysis(String careerName, List<String> currentSkills) {
        return mlServiceClient.analyzeSkillGap(careerName, currentSkills);
    }

    public Map<String, Object> getLearningResources(List<String> skills) {
        return mlServiceClient.getLearningResources(skills);
    }

    public Map<String, Object> getSalaryPrediction(String careerName, int skillsCount, int experienceYears) {
        return mlServiceClient.predictSalary(careerName, skillsCount, experienceYears);
    }

    public Map<String, Object> getRoadmap(String careerName, List<String> currentSkills) {
        return mlServiceClient.getRoadmapVisualization(careerName, currentSkills);
    }

    public boolean checkMLServiceHealth() {
        return mlServiceClient.isMLServiceHealthy();
    }
}
