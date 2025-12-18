package com.careeradvice.backend.repository;

import com.careeradvice.backend.model.entity.MentorshipRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MentorshipRequestRepository extends JpaRepository<MentorshipRequest, Long> {
    List<MentorshipRequest> findByUserId(Long userId);
    List<MentorshipRequest> findByMentorId(Long mentorId);
    boolean existsByUserIdAndMentorIdAndStatus(Long userId, Long mentorId, String status);
}
