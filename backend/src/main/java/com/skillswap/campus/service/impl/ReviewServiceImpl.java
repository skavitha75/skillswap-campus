package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.review.CreateReviewRequest;
import com.skillswap.campus.dto.review.ReviewDto;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.Review;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.NotificationType;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.ReviewRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.NotificationService;
import com.skillswap.campus.service.ReviewService;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Override
    @Transactional
    public ReviewDto createReview(Long reviewerId, CreateReviewRequest request) {
        if (reviewerId.equals(request.getRevieweeId())) {
            throw new BadRequestException("You cannot submit a peer review for yourself");
        }

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", reviewerId));

        User reviewee = userRepository.findById(request.getRevieweeId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getRevieweeId()));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        if (!isProjectTeamMember(project, reviewerId)) {
            throw new ForbiddenException("You can only submit reviews for projects where you are a team member");
        }

        if (!isProjectTeamMember(project, request.getRevieweeId())) {
            throw new BadRequestException("The reviewed user must be a member of the specified project team");
        }

        if (reviewRepository.existsByProjectIdAndReviewerIdAndRevieweeId(project.getId(), reviewerId, request.getRevieweeId())) {
            throw new BadRequestException("You have already reviewed this teammate for this project");
        }

        Review review = Review.builder()
                .project(project)
                .reviewer(reviewer)
                .reviewee(reviewee)
                .rating(request.getRating())
                .comment(request.getComment().trim())
                .build();

        Review saved = reviewRepository.save(review);

        notificationService.sendNotification(
                reviewee,
                "New Peer Review",
                reviewer.getFullName() + " left a " + request.getRating() + "-star review for your collaboration on '" + project.getTitle() + "'.",
                NotificationType.REVIEW,
                saved.getId()
        );

        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getReviewsForProject(Long projectId) {
        return reviewRepository.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getReviewsForUser(Long userId) {
        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getAverageRatingForUser(Long userId) {
        Double avg = reviewRepository.getAverageRatingForUser(userId);
        return avg != null ? Math.round(avg * 10.0) / 10.0 : 5.0;
    }

    private boolean isProjectTeamMember(Project project, Long userId) {
        boolean isCreator = project.getCreator().getId().equals(userId);
        boolean isMember = project.getTeam() != null &&
                teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), userId);
        return isCreator || isMember;
    }

    private ReviewDto mapToDto(Review review) {
        return ReviewDto.builder()
                .id(review.getId())
                .projectId(review.getProject().getId())
                .projectTitle(review.getProject().getTitle())
                .reviewer(userService.mapToProfileResponse(review.getReviewer()))
                .reviewee(userService.mapToProfileResponse(review.getReviewee()))
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
