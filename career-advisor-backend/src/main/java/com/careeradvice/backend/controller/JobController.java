package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.JobApplicationRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.JobApplicationResponse;
import com.careeradvice.backend.model.entity.Job;
import com.careeradvice.backend.model.entity.JobApplication;
import com.careeradvice.backend.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class JobController {

    private final JobService jobService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Job>>> getAllJobs() {
        List<Job> jobs = jobService.getAllActiveJobs();
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<ApiResponse<Job>> getJobById(@PathVariable Long jobId) {
        Job job = jobService.getJobById(jobId);
        return ResponseEntity.ok(ApiResponse.success(job));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Job>>> searchJobs(
            @RequestParam(required = false) String keyword) {
        List<Job> jobs = jobService.searchJobs(keyword);
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/type/{jobType}")
    public ResponseEntity<ApiResponse<List<Job>>> getJobsByType(@PathVariable String jobType) {
        List<Job> jobs = jobService.getJobsByType(jobType);
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @PostMapping("/{jobId}/apply")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> applyForJob(
            Authentication authentication,
            @PathVariable Long jobId,
            @RequestBody(required = false) JobApplicationRequest request) {
        try {
            String email = authentication.getName();
            String notes = request != null ? request.getNotes() : "";

            JobApplication application = jobService.applyForJob(email, jobId, notes);
            JobApplicationResponse response = JobApplicationResponse.from(application);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Application submitted successfully", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace(); // Log the full error
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to submit application: " + e.getMessage()));
        }
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<JobApplicationResponse>>> getUserApplications(
            Authentication authentication) {
        String email = authentication.getName();
        List<JobApplication> applications = jobService.getUserApplications(email);

        // Convert to DTO to avoid serialization issues
        List<JobApplicationResponse> responses = applications.stream()
                .map(JobApplicationResponse::from)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/{jobId}/applied")
    public ResponseEntity<ApiResponse<Boolean>> checkIfApplied(
            Authentication authentication,
            @PathVariable Long jobId) {
        String email = authentication.getName();
        boolean hasApplied = jobService.hasUserApplied(email, jobId);
        return ResponseEntity.ok(ApiResponse.success(hasApplied));
    }

    @PutMapping("/applications/{applicationId}/status")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> request) {
        String status = request.get("status");
        JobApplication application = jobService.updateApplicationStatus(applicationId, status);
        JobApplicationResponse response = JobApplicationResponse.from(application);
        return ResponseEntity.ok(ApiResponse.success("Status updated", response));
    }
}
