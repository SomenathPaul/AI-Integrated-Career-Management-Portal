package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.entity.Job;
import com.careeradvice.backend.model.entity.JobApplication;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.JobApplicationRepository;
import com.careeradvice.backend.repository.JobRepository;
import com.careeradvice.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j  // Add logging
public class JobService {

    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final UserRepository userRepository;

    public List<Job> getAllActiveJobs() {
        return jobRepository.findByIsActiveTrue();
    }

    public Job getJobById(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
    }

    public List<Job> searchJobs(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllActiveJobs();
        }
        return jobRepository.searchJobs(keyword.trim());
    }

    public List<Job> getJobsByType(String jobType) {
        return jobRepository.findByJobTypeAndIsActiveTrue(jobType);
    }

    @Transactional
    public JobApplication applyForJob(String email, Long jobId, String notes) {
        log.info("Processing job application - User: {}, Job ID: {}", email, jobId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        // Check if already applied
        if (jobApplicationRepository.existsByUserIdAndJobId(user.getId(), jobId)) {
            log.warn("User {} has already applied for job {}", email, jobId);
            throw new IllegalArgumentException("You have already applied for this job");
        }

        JobApplication application = new JobApplication();
        application.setUser(user);
        application.setJob(job);
        application.setStatus("APPLIED");
        application.setNotes(notes != null ? notes : ""); // Handle null notes

        JobApplication savedApplication = jobApplicationRepository.save(application);
        log.info("Application submitted successfully - Application ID: {}", savedApplication.getId());

        return savedApplication;
    }

    public List<JobApplication> getUserApplications(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return jobApplicationRepository.findByUserId(user.getId());
    }

    @Transactional
    public JobApplication updateApplicationStatus(Long applicationId, String status) {
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        application.setStatus(status);
        return jobApplicationRepository.save(application);
    }

    public boolean hasUserApplied(String email, Long jobId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return jobApplicationRepository.existsByUserIdAndJobId(user.getId(), jobId);
    }
}
