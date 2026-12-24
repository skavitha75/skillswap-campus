package com.skillswap.campus.service;

import com.skillswap.campus.dto.review.CreateReviewRequest;
import com.skillswap.campus.dto.review.ReviewDto;

import java.util.List;

public interface ReviewService {
    ReviewDto createReview(Long reviewerId, CreateReviewRequest request);
    List<ReviewDto> getReviewsForProject(Long projectId);
    List<ReviewDto> getReviewsForUser(Long userId);
    Double getAverageRatingForUser(Long userId);
}
