package com.careeradvice.backend.model.dto.response;

import com.careeradvice.backend.model.entity.Mentor;
import com.careeradvice.backend.model.entity.MentorshipRequest;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MentorshipRequestResponse {
    private Long id;
    private Mentor mentor;
    private String message;
    private String preferredTiming;
    private String goals;
    private String status;
    private LocalDateTime sessionDate;
    private String mentorResponse;
    private LocalDateTime requestedAt;
    private LocalDateTime updatedAt;

    public static MentorshipRequestResponse from(MentorshipRequest request) {
        return new MentorshipRequestResponse(
                request.getId(),
                request.getMentor(),
                request.getMessage(),
                request.getPreferredTiming(),
                request.getGoals(),
                request.getStatus(),
                request.getSessionDate(),
                request.getMentorResponse(),
                request.getRequestedAt(),
                request.getUpdatedAt()
        );
    }
}
