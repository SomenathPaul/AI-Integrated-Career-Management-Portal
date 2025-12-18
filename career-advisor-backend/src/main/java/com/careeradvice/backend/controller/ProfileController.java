package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.ProfileUpdateRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.UserProfileResponse;
import com.careeradvice.backend.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(Authentication authentication) {
        String email = authentication.getName();
        UserProfileResponse profile = profileService.getProfile(email);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            Authentication authentication,
            @RequestBody ProfileUpdateRequest request) {
        String email = authentication.getName();
        UserProfileResponse profile = profileService.updateProfile(email, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }

    @GetMapping("/strength")
    public ResponseEntity<ApiResponse<Integer>> getProfileStrength(Authentication authentication) {
        String email = authentication.getName();
        Integer strength = profileService.getProfileStrength(email);
        return ResponseEntity.ok(ApiResponse.success(strength));
    }
}
