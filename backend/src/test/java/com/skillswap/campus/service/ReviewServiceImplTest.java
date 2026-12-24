package com.skillswap.campus.service;

import com.skillswap.campus.dto.review.CreateReviewRequest;
import com.skillswap.campus.dto.review.ReviewDto;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.Review;
import com.skillswap.campus.entity.Team;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.ReviewRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.impl.ReviewServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReviewServiceImplTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private ProjectRepository projectRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private TeamMemberRepository teamMemberRepository;
    @Mock
    private NotificationService notificationService;
    @Mock
    private UserService userService;

    @InjectMocks
    private ReviewServiceImpl reviewService;

    @Test
    void createReview_succeedsWhenBothUsersAreTeamMembers() {
        User reviewer = User.builder().id(1L).fullName("Alex").build();
        User reviewee = User.builder().id(2L).fullName("Priya").build();
        Team team = Team.builder().id(10L).name("Alpha Squad").build();
        Project project = Project.builder().id(5L).title("Drone Nav").creator(reviewer).team(team).build();

        CreateReviewRequest req = CreateReviewRequest.builder()
                .projectId(5L).revieweeId(2L).rating(5).comment("Great teamwork!").build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(reviewer));
        when(userRepository.findById(2L)).thenReturn(Optional.of(reviewee));
        when(projectRepository.findById(5L)).thenReturn(Optional.of(project));
        when(teamMemberRepository.existsByTeamIdAndUserId(10L, 2L)).thenReturn(true);
        when(reviewRepository.existsByProjectIdAndReviewerIdAndRevieweeId(5L, 1L, 2L)).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(99L);
            return r;
        });
        when(userService.mapToProfileResponse(any(User.class))).thenReturn(UserProfileResponse.builder().build());

        ReviewDto result = reviewService.createReview(1L, req);
        assertEquals(99L, result.getId());
        assertEquals(5, result.getRating());
    }

    @Test
    void createReview_throwsForbiddenWhenReviewerNotOnTeam() {
        User outsider = User.builder().id(9L).fullName("Outsider").build();
        User creator = User.builder().id(1L).fullName("Alex").build();
        User reviewee = User.builder().id(2L).fullName("Priya").build();
        Team team = Team.builder().id(10L).name("Alpha Squad").build();
        Project project = Project.builder().id(5L).title("Drone Nav").creator(creator).team(team).build();

        CreateReviewRequest req = CreateReviewRequest.builder()
                .projectId(5L).revieweeId(2L).rating(4).comment("Looks nice").build();

        when(userRepository.findById(9L)).thenReturn(Optional.of(outsider));
        when(userRepository.findById(2L)).thenReturn(Optional.of(reviewee));
        when(projectRepository.findById(5L)).thenReturn(Optional.of(project));
        when(teamMemberRepository.existsByTeamIdAndUserId(10L, 9L)).thenReturn(false);

        assertThrows(ForbiddenException.class, () -> reviewService.createReview(9L, req));
        verify(reviewRepository, never()).save(any());
    }

    @Test
    void createReview_throwsBadRequestWhenRevieweeNotOnTeam() {
        User creator = User.builder().id(1L).fullName("Alex").build();
        User outsider = User.builder().id(9L).fullName("Outsider").build();
        Team team = Team.builder().id(10L).name("Alpha Squad").build();
        Project project = Project.builder().id(5L).title("Drone Nav").creator(creator).team(team).build();

        CreateReviewRequest req = CreateReviewRequest.builder()
                .projectId(5L).revieweeId(9L).rating(3).comment("Review").build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(creator));
        when(userRepository.findById(9L)).thenReturn(Optional.of(outsider));
        when(projectRepository.findById(5L)).thenReturn(Optional.of(project));
        when(teamMemberRepository.existsByTeamIdAndUserId(10L, 9L)).thenReturn(false);

        assertThrows(BadRequestException.class, () -> reviewService.createReview(1L, req));
        verify(reviewRepository, never()).save(any());
    }
}
