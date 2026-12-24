package com.skillswap.campus.service;

import com.skillswap.campus.dto.user.UpdateProfileRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.entity.enums.Role;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.ReviewRepository;
import com.skillswap.campus.repository.SkillRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.impl.UserServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private SkillRepository skillRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void getUserProfile_usesRealCompletedProjectsCount() {
        User user = User.builder()
                .id(1L)
                .email("alex@campus.edu")
                .fullName("Alex Chen")
                .role(Role.ROLE_STUDENT)
                .interests(new HashSet<>(Set.of("Edge AI")))
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(reviewRepository.getAverageRatingForUser(1L)).thenReturn(4.75);
        when(projectRepository.countProjectsByUserAndStatus(1L, ProjectStatus.COMPLETED)).thenReturn(2L);

        UserProfileResponse profile = userService.getUserProfile(1L);

        assertEquals(2, profile.getCompletedProjectsCount());
        assertEquals(4.8, profile.getAverageRating());
        assertTrue(profile.getInterests().contains("Edge AI"));
    }

    @Test
    void addInterest_rejectsDuplicateCaseInsensitive() {
        User user = User.builder()
                .id(1L)
                .email("alex@campus.edu")
                .fullName("Alex Chen")
                .interests(new HashSet<>(Set.of("Cloud Architecture")))
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        assertThrows(BadRequestException.class,
                () -> userService.addInterest(1L, "cloud architecture"));
    }

    @Test
    void updateProfile_rejectsUnsafeJavascriptUrl() {
        User user = User.builder()
                .id(1L)
                .email("alex@campus.edu")
                .fullName("Alex Chen")
                .build();
        UpdateProfileRequest request = UpdateProfileRequest.builder()
                .portfolioUrl("javascript:alert(1)")
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        assertThrows(BadRequestException.class, () -> userService.updateProfile(1L, request));
    }
}
