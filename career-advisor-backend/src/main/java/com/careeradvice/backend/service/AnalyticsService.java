package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.dto.response.AnalyticsResponse;
import com.careeradvice.backend.model.entity.JobApplication;
import com.careeradvice.backend.model.entity.Profile;
import com.careeradvice.backend.model.entity.Skill;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final SkillRepository skillRepository;
    private final JobApplicationRepository jobApplicationRepository;

    public AnalyticsResponse getUserAnalytics(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        List<Skill> skills = skillRepository.findByUserId(user.getId());
        List<JobApplication> applications = jobApplicationRepository.findByUserId(user.getId());

        return AnalyticsResponse.builder()
                .profileStrength(profile.getProfileStrength())
                .totalSkills(skills.size())
                .totalApplications(applications.size())
                .careerMatchScore(calculateCareerMatchScore(profile, skills))
                .skillsByProficiency(getSkillsByProficiency(skills))
                .applicationsByStatus(getApplicationsByStatus(applications))
                .careerReadiness(calculateCareerReadiness(profile, skills, applications))
                .skillGrowthTrend(getSkillGrowthTrend(skills))
                .build();
    }

    private Integer calculateCareerMatchScore(Profile profile, List<Skill> skills) {
        int score = 0;

        // Profile completeness (40%)
        score += (profile.getProfileStrength() * 40) / 100;

        // Skills count (30%)
        int skillScore = Math.min(skills.size() * 5, 30);
        score += skillScore;

        // Advanced skills (30%)
        long advancedSkills = skills.stream()
                .filter(s -> "Advanced".equals(s.getProficiencyLevel()) || 
                           "Expert".equals(s.getProficiencyLevel()))
                .count();
        score += Math.min(advancedSkills * 10, 30);

        return Math.min(score, 100);
    }

    private Map<String, Integer> getSkillsByProficiency(List<Skill> skills) {
        Map<String, Integer> proficiencyMap = new HashMap<>();
        proficiencyMap.put("Beginner", 0);
        proficiencyMap.put("Intermediate", 0);
        proficiencyMap.put("Advanced", 0);
        proficiencyMap.put("Expert", 0);

        for (Skill skill : skills) {
            String level = skill.getProficiencyLevel();
            if (level != null) {
                proficiencyMap.put(level, proficiencyMap.getOrDefault(level, 0) + 1);
            }
        }

        return proficiencyMap;
    }

    private Map<String, Integer> getApplicationsByStatus(List<JobApplication> applications) {
        Map<String, Integer> statusMap = new HashMap<>();
        statusMap.put("APPLIED", 0);
        statusMap.put("REVIEWING", 0);
        statusMap.put("INTERVIEW", 0);
        statusMap.put("ACCEPTED", 0);
        statusMap.put("REJECTED", 0);

        for (JobApplication app : applications) {
            String status = app.getStatus();
            if (status != null) {
                statusMap.put(status, statusMap.getOrDefault(status, 0) + 1);
            }
        }

        return statusMap;
    }

    private Map<String, Object> calculateCareerReadiness(Profile profile, List<Skill> skills, List<JobApplication> applications) {
        Map<String, Object> readiness = new HashMap<>();

        int readinessScore = 0;

        // Profile strength component (25%)
        readinessScore += (profile.getProfileStrength() * 25) / 100;

        // Skills component (35%)
        int skillsScore = Math.min(skills.size() * 3, 35);
        readinessScore += skillsScore;

        // Experience component (20%)
        int totalExperience = skills.stream()
                .mapToInt(s -> s.getYearsOfExperience() != null ? s.getYearsOfExperience() : 0)
                .sum();
        int experienceScore = Math.min(totalExperience * 2, 20);
        readinessScore += experienceScore;

        // Application activity (20%)
        int activityScore = Math.min(applications.size() * 4, 20);
        readinessScore += activityScore;

        readiness.put("score", Math.min(readinessScore, 100));
        readiness.put("profileComponent", (profile.getProfileStrength() * 25) / 100);
        readiness.put("skillsComponent", skillsScore);
        readiness.put("experienceComponent", experienceScore);
        readiness.put("activityComponent", activityScore);

        // Recommendations
        String recommendation;
        if (readinessScore >= 80) {
            recommendation = "Excellent! You're ready to pursue your career goals.";
        } else if (readinessScore >= 60) {
            recommendation = "Good progress! Focus on building more skills and experience.";
        } else if (readinessScore >= 40) {
            recommendation = "You're on the right track. Complete your profile and add more skills.";
        } else {
            recommendation = "Getting started! Complete your profile and start learning new skills.";
        }
        readiness.put("recommendation", recommendation);

        return readiness;
    }

    private Map<String, Integer> getSkillGrowthTrend(List<Skill> skills) {
        Map<String, Integer> trend = new HashMap<>();
        LocalDateTime now = LocalDateTime.now();

        // Count skills added in each time period
        int thisMonth = 0;
        int lastMonth = 0;
        int twoMonthsAgo = 0;
        int threeMonthsAgo = 0;
        int older = 0;

        for (Skill skill : skills) {
            LocalDateTime addedAt = skill.getAddedAt();
            if (addedAt == null) {
                older++;
                continue;
            }

            long daysOld = java.time.temporal.ChronoUnit.DAYS.between(addedAt, now);

            if (daysOld <= 30) {
                thisMonth++;
            } else if (daysOld <= 60) {
                lastMonth++;
            } else if (daysOld <= 90) {
                twoMonthsAgo++;
            } else if (daysOld <= 120) {
                threeMonthsAgo++;
            } else {
                older++;
            }
        }

        trend.put("thisMonth", thisMonth);
        trend.put("lastMonth", lastMonth);
        trend.put("twoMonthsAgo", twoMonthsAgo);
        trend.put("threeMonthsAgo", threeMonthsAgo);
        trend.put("older", older);

        return trend;
    }
}
