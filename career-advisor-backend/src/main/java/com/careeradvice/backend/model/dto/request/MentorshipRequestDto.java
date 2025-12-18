package com.careeradvice.backend.model.dto.request;

import lombok.Data;

@Data
public class MentorshipRequestDto {
    private String message;
    private String preferredTiming;
    private String goals;
}
