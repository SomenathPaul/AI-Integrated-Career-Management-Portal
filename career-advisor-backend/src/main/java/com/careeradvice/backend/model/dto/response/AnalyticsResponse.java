package com.careeradvice.backend.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {
    private Integer profileStrength;
    private Integer totalSkills;
    private Integer totalApplications;
    private Integer careerMatchScore;
    
    private Map<String, Integer> skillsByProficiency;
    private Map<String, Integer> applicationsByStatus;
    private Map<String, Object> careerReadiness;
    private Map<String, Integer> skillGrowthTrend;
}
