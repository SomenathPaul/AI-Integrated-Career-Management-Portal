package com.careeradvice.backend.model.dto.response;

import com.careeradvice.backend.model.entity.Job;
import com.careeradvice.backend.model.entity.JobApplication;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationResponse {
    private Long id;
    private Job job;
    private String status;
    private String notes;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;

    public static JobApplicationResponse from(JobApplication application) {
        return new JobApplicationResponse(
                application.getId(),
                application.getJob(),
                application.getStatus(),
                application.getNotes(),
                application.getAppliedAt(),
                application.getUpdatedAt()
        );
    }
}
