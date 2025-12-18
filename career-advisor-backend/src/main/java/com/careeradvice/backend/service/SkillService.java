package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.dto.request.SkillRequest;
import com.careeradvice.backend.model.dto.response.SkillResponse;
import com.careeradvice.backend.model.entity.Skill;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.SkillRepository;
import com.careeradvice.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;

    public List<SkillResponse> getUserSkills(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return skillRepository.findByUserId(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public SkillResponse addSkill(String email, SkillRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Skill skill = new Skill();
        skill.setUser(user);
        skill.setSkillName(request.getSkillName());
        skill.setProficiencyLevel(request.getProficiencyLevel());
        skill.setYearsOfExperience(request.getYearsOfExperience());
        skill.setIsVerified(false);

        Skill savedSkill = skillRepository.save(skill);
        return mapToResponse(savedSkill);
    }

    @Transactional
    public SkillResponse updateSkill(String email, Long skillId, SkillRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));

        if (!skill.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't have permission to update this skill");
        }

        skill.setSkillName(request.getSkillName());
        skill.setProficiencyLevel(request.getProficiencyLevel());
        skill.setYearsOfExperience(request.getYearsOfExperience());

        Skill updatedSkill = skillRepository.save(skill);
        return mapToResponse(updatedSkill);
    }

    @Transactional
    public void deleteSkill(String email, Long skillId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));

        if (!skill.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't have permission to delete this skill");
        }

        skillRepository.delete(skill);
    }

    private SkillResponse mapToResponse(Skill skill) {
        return SkillResponse.builder()
                .id(skill.getId())
                .skillName(skill.getSkillName())
                .proficiencyLevel(skill.getProficiencyLevel())
                .yearsOfExperience(skill.getYearsOfExperience())
                .isVerified(skill.getIsVerified())
                .addedAt(skill.getAddedAt())
                .build();
    }
}
