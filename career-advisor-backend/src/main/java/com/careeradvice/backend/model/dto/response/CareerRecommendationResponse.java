package com.careeradvice.backend.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CareerRecommendationResponse {
    private Map<String, Object> topRecommendation;
    private List<Map<String, Object>> alternativeCareers;
    private List<Map<String, Object>> allPredictions;
}
