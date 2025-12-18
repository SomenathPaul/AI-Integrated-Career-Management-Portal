package com.careeradvice.backend.controller;

import com.careeradvice.backend.model.dto.response.AnalyticsResponse;
import com.careeradvice.backend.model.dto.response.ApiResponse;
import com.careeradvice.backend.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getUserAnalytics(
            Authentication authentication) {
        String email = authentication.getName();
        AnalyticsResponse analytics = analyticsService.getUserAnalytics(email);
        return ResponseEntity.ok(ApiResponse.success(analytics));
    }
}
