package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.admin.AdminStatsResponse;
import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.entity.enums.RequestStatus;
import com.skillswap.campus.entity.enums.Role;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.CollaborationRequestRepository;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.ReviewRepository;
import com.skillswap.campus.repository.TaskRepository;
import com.skillswap.campus.repository.TeamRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.AdminService;
import com.skillswap.campus.service.ProjectService;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TeamRepository teamRepository;
    private final TaskRepository taskRepository;
    private final CollaborationRequestRepository collaborationRequestRepository;
    private final ReviewRepository reviewRepository;
    private final UserService userService;
    private final ProjectService projectService;

    @Override
    @Transactional(readOnly = true)
    public AdminStatsResponse getPlatformStats() {
        List<User> allUsers = userRepository.findAll();
        long students = allUsers.stream().filter(u -> u.getRole() == Role.ROLE_STUDENT).count();
        long mentors = allUsers.stream().filter(u -> u.getRole() == Role.ROLE_MENTOR).count();
        long admins = allUsers.stream().filter(u -> u.getRole() == Role.ROLE_ADMIN).count();

        List<Project> allProjects = projectRepository.findAll();
        long open = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.OPEN).count();
        long inProgress = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.IN_PROGRESS).count();
        long completed = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.COMPLETED).count();

        long pendingRequests = collaborationRequestRepository.findAll().stream()
                .filter(r -> r.getStatus() == RequestStatus.PENDING)
                .count();

        return AdminStatsResponse.builder()
                .totalUsers(allUsers.size())
                .totalStudents(students)
                .totalMentors(mentors)
                .totalAdmins(admins)
                .totalProjects(allProjects.size())
                .openProjects(open)
                .inProgressProjects(inProgress)
                .completedProjects(completed)
                .totalTeams(teamRepository.count())
                .totalTasks(taskRepository.count())
                .pendingRequests(pendingRequests)
                .totalReviews(reviewRepository.count())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserProfileResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(userService::mapToProfileResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserProfileResponse updateUserRole(Long adminId, Long targetUserId, Role newRole) {
        if (adminId.equals(targetUserId) && newRole != Role.ROLE_ADMIN) {
            throw new BadRequestException("Administrators cannot remove their own ADMIN role");
        }
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));
        target.setRole(newRole);
        User saved = userRepository.save(target);
        return userService.mapToProfileResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ProjectResponse> getAllProjects(Pageable pageable) {
        return projectService.getAllProjects(null, null, null, pageable);
    }

    @Override
    @Transactional
    public void deleteProject(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));
        projectRepository.delete(project);
    }
}
