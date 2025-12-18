package com.careeradvice.backend.model.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "mentors")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Mentor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(length = 100)
    private String designation;

    @Column(length = 255)
    private String company;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    @Column(name = "expertise_areas", columnDefinition = "TEXT")
    private String expertiseAreas; // Comma-separated

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "profile_image_url")
    private String profileImageUrl;

    @Column(name = "hourly_rate")
    private String hourlyRate;

    @Column(name = "availability", length = 100)
    private String availability; // e.g., "Weekends", "Weekdays Evening"

    @Column(name = "total_mentees")
    private Integer totalMentees = 0;

    @Column(name = "rating")
    private Double rating = 0.0;

    @Column(name = "is_available")
    private Boolean isAvailable = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
