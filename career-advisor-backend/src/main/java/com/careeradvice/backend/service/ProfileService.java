package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.dto.request.ProfileUpdateRequest;
import com.careeradvice.backend.model.dto.response.UserProfileResponse;
import com.careeradvice.backend.model.entity.Profile;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.ProfileRepository;
import com.careeradvice.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    public UserProfileResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        return mapToResponse(user, profile);
    }

    @Transactional
    public UserProfileResponse updateProfile(String email, ProfileUpdateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        // Update profile fields
        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getDateOfBirth() != null) profile.setDateOfBirth(request.getDateOfBirth());
        if (request.getGender() != null) profile.setGender(request.getGender());
        if (request.getLocation() != null) profile.setLocation(request.getLocation());
        if (request.getBio() != null) profile.setBio(request.getBio());

        // Recalculate profile strength
        profile.setProfileStrength(calculateProfileStrength(profile));

        Profile updatedProfile = profileRepository.save(profile);
        return mapToResponse(user, updatedProfile);
    }

    public Integer getProfileStrength(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        return calculateProfileStrength(profile);
    }

    private Integer calculateProfileStrength(Profile profile) {
        int strength = 10; // Base strength

        if (profile.getFullName() != null && !profile.getFullName().isEmpty()) strength += 15;
        if (profile.getPhone() != null && !profile.getPhone().isEmpty()) strength += 10;
        if (profile.getDateOfBirth() != null) strength += 10;
        if (profile.getGender() != null && !profile.getGender().isEmpty()) strength += 5;
        if (profile.getLocation() != null && !profile.getLocation().isEmpty()) strength += 10;
        if (profile.getBio() != null && !profile.getBio().isEmpty()) strength += 15;
        if (profile.getProfilePicture() != null && !profile.getProfilePicture().isEmpty()) strength += 15;

        // Additional 20% comes from skills, education, etc. (to be implemented)

        return Math.min(strength, 100);
    }

    private UserProfileResponse mapToResponse(User user, Profile profile) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(profile.getFullName())
                .phone(profile.getPhone())
                .dateOfBirth(profile.getDateOfBirth())
                .gender(profile.getGender())
                .location(profile.getLocation())
                .profilePicture(profile.getProfilePicture())
                .bio(profile.getBio())
                .profileStrength(profile.getProfileStrength())
                .build();
    }
}
