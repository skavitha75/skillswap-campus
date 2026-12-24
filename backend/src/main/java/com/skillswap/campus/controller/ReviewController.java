package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.review.CreateReviewRequest;
import com.skillswap.campus.dto.review.ReviewDto;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateReviewRequest request) {
        ReviewDto response = reviewService.createReview(userPrincipal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Peer review submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getProjectReviews(@PathVariable Long projectId) {
        List<ReviewDto> response = reviewService.getReviewsForProject(projectId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getUserReviews(@PathVariable Long userId) {
        List<ReviewDto> response = reviewService.getReviewsForUser(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/user/{userId}/average")
    public ResponseEntity<ApiResponse<Double>> getAverageRating(@PathVariable Long userId) {
        Double avg = reviewService.getAverageRatingForUser(userId);
        return ResponseEntity.ok(ApiResponse.success("Average rating retrieved", avg));
    }
}
