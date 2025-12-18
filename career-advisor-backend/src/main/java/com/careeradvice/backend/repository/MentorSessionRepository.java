package com.careeradvice.backend.repository;

import com.careeradvice.backend.model.entity.MentorSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MentorSessionRepository extends JpaRepository<MentorSession, Long> {
    List<MentorSession> findByRequestId(Long requestId);
}
