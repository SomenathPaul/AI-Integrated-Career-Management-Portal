package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.ResumeRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.ResumeResponse;
import com.careeradvice.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ResumeController {

    private final ResumeService resumeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getUserResumes(
            Authentication authentication) {
        String email = authentication.getName();
        List<ResumeResponse> resumes = resumeService.getUserResumes(email);
        return ResponseEntity.ok(ApiResponse.success(resumes));
    }

    @GetMapping("/{resumeId}")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResumeById(
            Authentication authentication,
            @PathVariable Long resumeId) {
        String email = authentication.getName();
        ResumeResponse resume = resumeService.getResumeById(email, resumeId);
        return ResponseEntity.ok(ApiResponse.success(resume));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ResumeResponse>> createResume(
            Authentication authentication,
            @RequestBody ResumeRequest request) {
        String email = authentication.getName();
        ResumeResponse resume = resumeService.createResume(email, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume created successfully", resume));
    }

    @PutMapping("/{resumeId}")
    public ResponseEntity<ApiResponse<ResumeResponse>> updateResume(
            Authentication authentication,
            @PathVariable Long resumeId,
            @RequestBody ResumeRequest request) {
        String email = authentication.getName();
        ResumeResponse resume = resumeService.updateResume(email, resumeId, request);
        return ResponseEntity.ok(ApiResponse.success("Resume updated successfully", resume));
    }

    @DeleteMapping("/{resumeId}")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            Authentication authentication,
            @PathVariable Long resumeId) {
        String email = authentication.getName();
        resumeService.deleteResume(email, resumeId);
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }

    @GetMapping("/auto-generate")
    public ResponseEntity<ApiResponse<String>> autoGenerateResume(
            Authentication authentication) {
        String email = authentication.getName();
        String resumeData = resumeService.autoGenerateResume(email);
        return ResponseEntity.ok(ApiResponse.success(resumeData));
    }
}
