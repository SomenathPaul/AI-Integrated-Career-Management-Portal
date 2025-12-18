package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.MentorshipRequestDto;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.MentorshipRequestResponse;
import com.careeradvice.backend.model.entity.Mentor;
import com.careeradvice.backend.model.entity.MentorshipRequest;
import com.careeradvice.backend.service.MentorshipService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/mentorship")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MentorshipController {

    private final MentorshipService mentorshipService;

    @GetMapping("/mentors")
    public ResponseEntity<ApiResponse<List<Mentor>>> getAllMentors() {
        List<Mentor> mentors = mentorshipService.getAllAvailableMentors();
        return ResponseEntity.ok(ApiResponse.success(mentors));
    }

    @GetMapping("/mentors/{mentorId}")
    public ResponseEntity<ApiResponse<Mentor>> getMentorById(@PathVariable Long mentorId) {
        Mentor mentor = mentorshipService.getMentorById(mentorId);
        return ResponseEntity.ok(ApiResponse.success(mentor));
    }

    @GetMapping("/mentors/search")
    public ResponseEntity<ApiResponse<List<Mentor>>> searchMentors(
            @RequestParam(required = false) String expertise) {
        List<Mentor> mentors = mentorshipService.getMentorsByExpertise(expertise);
        return ResponseEntity.ok(ApiResponse.success(mentors));
    }

    @GetMapping("/mentors/top-rated")
    public ResponseEntity<ApiResponse<List<Mentor>>> getTopRatedMentors() {
        List<Mentor> mentors = mentorshipService.getTopRatedMentors();
        return ResponseEntity.ok(ApiResponse.success(mentors));
    }

    @PostMapping("/request/{mentorId}")
    public ResponseEntity<ApiResponse<MentorshipRequestResponse>> requestMentorship(
            Authentication authentication,
            @PathVariable Long mentorId,
            @RequestBody MentorshipRequestDto requestDto) {
        try {
            String email = authentication.getName();

            MentorshipRequest request = mentorshipService.requestMentorship(
                    email,
                    mentorId,
                    requestDto.getMessage(),
                    requestDto.getPreferredTiming(),
                    requestDto.getGoals()
            );

            MentorshipRequestResponse response = MentorshipRequestResponse.from(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Request sent successfully", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace(); // Log the error
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to send request: " + e.getMessage()));
        }
    }

    @GetMapping("/my-requests")
    public ResponseEntity<ApiResponse<List<MentorshipRequestResponse>>> getUserRequests(
            Authentication authentication) {
        String email = authentication.getName();
        List<MentorshipRequest> requests = mentorshipService.getUserRequests(email);

        // Convert to DTO
        List<MentorshipRequestResponse> responses = requests.stream()
                .map(MentorshipRequestResponse::from)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/mentors/{mentorId}/requested")
    public ResponseEntity<ApiResponse<Boolean>> checkIfRequested(
            Authentication authentication,
            @PathVariable Long mentorId) {
        String email = authentication.getName();
        boolean hasRequested = mentorshipService.hasUserRequestedMentor(email, mentorId);
        return ResponseEntity.ok(ApiResponse.success(hasRequested));
    }

    @PutMapping("/requests/{requestId}/status")
    public ResponseEntity<ApiResponse<MentorshipRequestResponse>> updateRequestStatus(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request) {
        String status = request.get("status");
        String response = request.get("response");

        MentorshipRequest updated = mentorshipService.updateRequestStatus(
                requestId, status, response);

        MentorshipRequestResponse responseDto = MentorshipRequestResponse.from(updated);
        return ResponseEntity.ok(ApiResponse.success("Status updated", responseDto));
    }
}
