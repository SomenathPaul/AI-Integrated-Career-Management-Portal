package com.careeradvice.backend.repository;

import com.careeradvice.backend.model.entity.Mentor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MentorRepository extends JpaRepository<Mentor, Long> {
    List<Mentor> findByIsAvailableTrue();
    
    @Query("SELECT m FROM Mentor m WHERE m.isAvailable = true AND " +
           "LOWER(m.expertiseAreas) LIKE LOWER(CONCAT('%', :expertise, '%'))")
    List<Mentor> findByExpertise(@Param("expertise") String expertise);
    
    List<Mentor> findTop10ByIsAvailableTrueOrderByRatingDesc();
}
