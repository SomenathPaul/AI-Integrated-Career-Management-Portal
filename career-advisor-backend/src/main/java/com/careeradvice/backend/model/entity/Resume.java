package com.careeradvice.backend.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(length = 50)
    private String template = "modern"; // modern, classic, professional, creative

    @Column(name = "personal_info", columnDefinition = "TEXT")
    private String personalInfo; // JSON format

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(columnDefinition = "TEXT")
    private String experience; // JSON format

    @Column(columnDefinition = "TEXT")
    private String education; // JSON format

    @Column(columnDefinition = "TEXT")
    private String skills; // JSON format

    @Column(columnDefinition = "TEXT")
    private String projects; // JSON format

    @Column(columnDefinition = "TEXT")
    private String certifications; // JSON format

    @Column(name = "is_public")
    private Boolean isPublic = false;

    @Column(name = "ats_score")
    private Integer atsScore = 0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
