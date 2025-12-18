package com.careeradvice.backend.service;

import com.careeradvice.backend.exception.ResourceNotFoundException;
import com.careeradvice.backend.model.entity.Mentor;
import com.careeradvice.backend.model.entity.MentorshipRequest;
import com.careeradvice.backend.model.entity.User;
import com.careeradvice.backend.repository.MentorRepository;
import com.careeradvice.backend.repository.MentorshipRequestRepository;
import com.careeradvice.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MentorshipService {

    private final MentorRepository mentorRepository;
    private final MentorshipRequestRepository requestRepository;
    private final UserRepository userRepository;

    public List<Mentor> getAllAvailableMentors() {
        return mentorRepository.findByIsAvailableTrue();
    }

    public Mentor getMentorById(Long mentorId) {
        return mentorRepository.findById(mentorId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentor not found with id: " + mentorId));
    }

    public List<Mentor> getMentorsByExpertise(String expertise) {
        if (expertise == null || expertise.trim().isEmpty()) {
            return getAllAvailableMentors();
        }
        return mentorRepository.findByExpertise(expertise.trim());
    }

    public List<Mentor> getTopRatedMentors() {
        return mentorRepository.findTop10ByIsAvailableTrueOrderByRatingDesc();
    }

    @Transactional
    public MentorshipRequest requestMentorship(String email, Long mentorId,
                                               String message, String preferredTiming, String goals) {
        log.info("Processing mentorship request - User: {}, Mentor ID: {}", email, mentorId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        Mentor mentor = mentorRepository.findById(mentorId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentor not found with id: " + mentorId));

        // Check if already has pending request
        if (requestRepository.existsByUserIdAndMentorIdAndStatus(
                user.getId(), mentorId, "PENDING")) {
            log.warn("User {} already has a pending request with mentor {}", email, mentorId);
            throw new IllegalArgumentException("You already have a pending request with this mentor");
        }

        MentorshipRequest request = new MentorshipRequest();
        request.setUser(user);
        request.setMentor(mentor);
        request.setMessage(message != null ? message : "");
        request.setPreferredTiming(preferredTiming);
        request.setGoals(goals != null ? goals : "");
        request.setStatus("PENDING");

        MentorshipRequest savedRequest = requestRepository.save(request);
        log.info("Mentorship request saved successfully - Request ID: {}", savedRequest.getId());

        return savedRequest;
    }

    public List<MentorshipRequest> getUserRequests(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return requestRepository.findByUserId(user.getId());
    }

    @Transactional
    public MentorshipRequest updateRequestStatus(Long requestId, String status, String response) {
        MentorshipRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + requestId));

        request.setStatus(status);
        if (response != null) {
            request.setMentorResponse(response);
        }

        // Update mentor's total mentees if accepted
        if ("ACCEPTED".equals(status)) {
            Mentor mentor = request.getMentor();
            mentor.setTotalMentees(mentor.getTotalMentees() + 1);
            mentorRepository.save(mentor);
        }

        return requestRepository.save(request);
    }

    public boolean hasUserRequestedMentor(String email, Long mentorId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return requestRepository.existsByUserIdAndMentorIdAndStatus(
                user.getId(), mentorId, "PENDING");
    }
}
