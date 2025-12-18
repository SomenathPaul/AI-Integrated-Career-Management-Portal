package com.careeradvice.backend.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillResponse {
    private Long id;
    private String skillName;
    private String proficiencyLevel;
    private Integer yearsOfExperience;
    private Boolean isVerified;
    private LocalDateTime addedAt;
}
