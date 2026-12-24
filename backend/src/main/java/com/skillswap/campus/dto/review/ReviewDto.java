package com.skillswap.campus.dto.review;

import com.skillswap.campus.dto.user.UserProfileResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewDto {
    private Long id;
    private Long projectId;
    private String projectTitle;
    private UserProfileResponse reviewer;
    private UserProfileResponse reviewee;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
