package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.request.SkillRequest;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.model.dto.response.SkillResponse;
import com.careeradvice.backend.service.SkillService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SkillController {

    private final SkillService skillService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SkillResponse>>> getUserSkills(Authentication authentication) {
        String email = authentication.getName();
        List<SkillResponse> skills = skillService.getUserSkills(email);
        return ResponseEntity.ok(ApiResponse.success(skills));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SkillResponse>> addSkill(
            Authentication authentication,
            @Valid @RequestBody SkillRequest request) {
        String email = authentication.getName();
        SkillResponse skill = skillService.addSkill(email, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Skill added successfully", skill));
    }

    @PutMapping("/{skillId}")
    public ResponseEntity<ApiResponse<SkillResponse>> updateSkill(
            Authentication authentication,
            @PathVariable Long skillId,
            @Valid @RequestBody SkillRequest request) {
        String email = authentication.getName();
        SkillResponse skill = skillService.updateSkill(email, skillId, request);
        return ResponseEntity.ok(ApiResponse.success("Skill updated successfully", skill));
    }

    @DeleteMapping("/{skillId}")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(
            Authentication authentication,
            @PathVariable Long skillId) {
        String email = authentication.getName();
        skillService.deleteSkill(email, skillId);
        return ResponseEntity.ok(ApiResponse.success("Skill deleted successfully", null));
    }
}
