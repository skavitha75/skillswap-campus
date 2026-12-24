package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.mentor.MentorFeedbackRequest;
import com.skillswap.campus.dto.mentor.MentorProjectOverviewDto;
import com.skillswap.campus.dto.mentor.MentorProjectProgressResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.MentorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/mentor")
@PreAuthorize("hasAnyRole('MENTOR', 'ADMIN')")
@RequiredArgsConstructor
public class MentorController {

    private final MentorService mentorService;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<List<MentorProjectOverviewDto>>> getProjectsOverview() {
        List<MentorProjectOverviewDto> overview = mentorService.getProjectsOverview();
        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @GetMapping("/projects/{projectId}/progress")
    public ResponseEntity<ApiResponse<MentorProjectProgressResponse>> getProjectProgress(@PathVariable Long projectId) {
        MentorProjectProgressResponse progress = mentorService.getProjectProgress(projectId);
        return ResponseEntity.ok(ApiResponse.success(progress));
    }

    @PostMapping("/projects/{projectId}/feedback")
    public ResponseEntity<ApiResponse<Void>> sendProjectFeedback(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId,
            @Valid @RequestBody MentorFeedbackRequest request) {
        mentorService.sendProjectFeedback(userPrincipal.getId(), projectId, request.getMessage());
        return ResponseEntity.ok(ApiResponse.success("Mentor feedback sent to team members", null));
    }
}
