package com.careeradvice.backend.model.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CareerPredictionRequest {

    @NotNull(message = "Age is required")
    @Min(value = 15, message = "Age must be at least 15")
    @Max(value = 100, message = "Age must be less than 100")
    private Integer age;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Education level is required")
    private String educationLevel;

    @NotBlank(message = "Stream is required")
    private String stream;

    @NotNull(message = "Academic percentage is required")
    @DecimalMin(value = "0.0", message = "Academic percentage must be at least 0")
    @DecimalMax(value = "100.0", message = "Academic percentage must be at most 100")
    private Double academicPercentage;

    @NotBlank(message = "Career interest is required")
    private String careerInterest;

    @NotBlank(message = "Learning style is required")
    private String learningStyle;

    @NotBlank(message = "Future goal is required")
    private String futureGoal;

    @NotBlank(message = "Tech domain is required")
    private String techDomain;

    private List<String> currentSkills;

    private Integer experienceYears = 0;
}
