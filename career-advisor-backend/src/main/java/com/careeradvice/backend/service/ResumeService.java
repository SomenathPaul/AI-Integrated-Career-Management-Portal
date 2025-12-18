package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.dto.request.ResumeRequest;
import com.careeradvice.backend.model.dto.response.ResumeResponse;
import com.careeradvice.backend.model.entity.Profile;
import com.careeradvice.backend.model.entity.Resume;
import com.careeradvice.backend.model.entity.Skill;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.ProfileRepository;
import com.careeradvice.backend.repository.ResumeRepository;
import com.careeradvice.backend.repository.SkillRepository;
import com.careeradvice.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final SkillRepository skillRepository;

    public List<ResumeResponse> getUserResumes(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return resumeRepository.findByUserId(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ResumeResponse getResumeById(String email, Long resumeId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't have permission to access this resume");
        }

        return mapToResponse(resume);
    }

    @Transactional
    public ResumeResponse createResume(String email, ResumeRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = new Resume();
        resume.setUser(user);
        resume.setTitle(request.getTitle());
        resume.setTemplate(request.getTemplate() != null ? request.getTemplate() : "modern");
        resume.setPersonalInfo(request.getPersonalInfo());
        resume.setSummary(request.getSummary());
        resume.setExperience(request.getExperience());
        resume.setEducation(request.getEducation());
        resume.setSkills(request.getSkills());
        resume.setProjects(request.getProjects());
        resume.setCertifications(request.getCertifications());
        resume.setIsPublic(request.getIsPublic() != null ? request.getIsPublic() : false);

        // Calculate ATS score
        resume.setAtsScore(calculateATSScore(resume));

        Resume savedResume = resumeRepository.save(resume);
        return mapToResponse(savedResume);
    }

    @Transactional
    public ResumeResponse updateResume(String email, Long resumeId, ResumeRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't have permission to update this resume");
        }

        resume.setTitle(request.getTitle());
        resume.setTemplate(request.getTemplate());
        resume.setPersonalInfo(request.getPersonalInfo());
        resume.setSummary(request.getSummary());
        resume.setExperience(request.getExperience());
        resume.setEducation(request.getEducation());
        resume.setSkills(request.getSkills());
        resume.setProjects(request.getProjects());
        resume.setCertifications(request.getCertifications());
        resume.setIsPublic(request.getIsPublic());

        // Recalculate ATS score
        resume.setAtsScore(calculateATSScore(resume));

        Resume updatedResume = resumeRepository.save(resume);
        return mapToResponse(updatedResume);
    }

    @Transactional
    public void deleteResume(String email, Long resumeId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't have permission to delete this resume");
        }

        resumeRepository.delete(resume);
    }

    public String autoGenerateResume(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        List<Skill> skills = skillRepository.findByUserId(user.getId());

        // Build JSON structure for auto-generated resume
        StringBuilder resumeData = new StringBuilder();
        resumeData.append("{");
        resumeData.append("\"fullName\":\"").append(profile.getFullName() != null ? profile.getFullName() : user.getUsername()).append("\",");
        resumeData.append("\"email\":\"").append(user.getEmail()).append("\",");
        resumeData.append("\"phone\":\"").append(profile.getPhone() != null ? profile.getPhone() : "").append("\",");
        resumeData.append("\"location\":\"").append(profile.getLocation() != null ? profile.getLocation() : "").append("\",");
        resumeData.append("\"bio\":\"").append(profile.getBio() != null ? profile.getBio() : "").append("\",");

        // Add skills
        resumeData.append("\"skills\":[");
        for (int i = 0; i < skills.size(); i++) {
            Skill skill = skills.get(i);
            resumeData.append("\"").append(skill.getSkillName()).append("\"");
            if (i < skills.size() - 1) resumeData.append(",");
        }
        resumeData.append("]");
        resumeData.append("}");

        return resumeData.toString();
    }

    private Integer calculateATSScore(Resume resume) {
        int score = 0;

        // Check for essential sections (50 points)
        if (resume.getPersonalInfo() != null && !resume.getPersonalInfo().isEmpty()) score += 10;
        if (resume.getSummary() != null && !resume.getSummary().isEmpty()) score += 10;
        if (resume.getExperience() != null && !resume.getExperience().isEmpty()) score += 15;
        if (resume.getEducation() != null && !resume.getEducation().isEmpty()) score += 10;
        if (resume.getSkills() != null && !resume.getSkills().isEmpty()) score += 15;

        // Check for additional sections (30 points)
        if (resume.getProjects() != null && !resume.getProjects().isEmpty()) score += 15;
        if (resume.getCertifications() != null && !resume.getCertifications().isEmpty()) score += 15;

        // Summary quality (20 points)
        if (resume.getSummary() != null && resume.getSummary().length() > 100) score += 10;
        if (resume.getSummary() != null && resume.getSummary().length() > 200) score += 10;

        return Math.min(score, 100);
    }

    private ResumeResponse mapToResponse(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .title(resume.getTitle())
                .template(resume.getTemplate())
                .personalInfo(resume.getPersonalInfo())
                .summary(resume.getSummary())
                .experience(resume.getExperience())
                .education(resume.getEducation())
                .skills(resume.getSkills())
                .projects(resume.getProjects())
                .certifications(resume.getCertifications())
                .isPublic(resume.getIsPublic())
                .atsScore(resume.getAtsScore())
                .createdAt(resume.getCreatedAt())
                .updatedAt(resume.getUpdatedAt())
                .build();
    }
}
