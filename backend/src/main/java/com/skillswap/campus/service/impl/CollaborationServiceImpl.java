package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.collaboration.CollabRequestDto;
import com.skillswap.campus.dto.collaboration.CreateCollabRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.*;
import com.skillswap.campus.entity.enums.NotificationType;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.entity.enums.RequestStatus;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.*;
import com.skillswap.campus.service.CollaborationService;
import com.skillswap.campus.service.NotificationService;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CollaborationServiceImpl implements CollaborationService {

    private final CollaborationRequestRepository collabRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Override
    @Transactional
    public CollabRequestDto sendRequest(Long studentId, CreateCollabRequest request) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", studentId));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        // Cannot apply to own project
        if (project.getCreator().getId().equals(studentId)) {
            throw new BadRequestException("You cannot apply to your own project");
        }

        // Cannot apply if already team member
        if (project.getTeam() != null && teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), studentId)) {
            throw new BadRequestException("You are already an active member of this project team");
        }

        // Check if team is already full
        if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
            throw new BadRequestException("This project has reached its maximum team capacity");
        }

        // Check if pending request exists
        if (collabRepository.existsByProjectIdAndStudentIdAndStatus(project.getId(), studentId, RequestStatus.PENDING)) {
            throw new BadRequestException("You already have an active pending collaboration request for this project");
        }

        CollaborationRequest collabRequest = CollaborationRequest.builder()
                .project(project)
                .student(student)
                .roleAppliedFor(request.getRoleAppliedFor().trim())
                .message(request.getMessage().trim())
                .status(RequestStatus.PENDING)
                .build();

        CollaborationRequest saved = collabRepository.save(collabRequest);

        // Notify project owner
        notificationService.sendNotification(
                project.getCreator(),
                "New Collaboration Request",
                student.getFullName() + " applied for '" + request.getRoleAppliedFor() + "' on '" + project.getTitle() + "'.",
                NotificationType.REQUEST,
                saved.getId()
        );

        return mapToDto(saved);
    }

    @Override
    @Transactional
    public CollabRequestDto respondToRequest(Long creatorId, Long requestId, Boolean accept) {
        CollaborationRequest request = collabRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("CollaborationRequest", "id", requestId));

        Project project = request.getProject();

        // Only the project creator can accept or reject
        if (!project.getCreator().getId().equals(creatorId)) {
            throw new ForbiddenException("Only the project creator can respond to collaboration requests");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("This request has already been processed: " + request.getStatus());
        }

        request.setRespondedAt(LocalDateTime.now());

        if (Boolean.TRUE.equals(accept)) {
            if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
                throw new BadRequestException("Team is already at maximum capacity (" + project.getMaxTeamSize() + " members)");
            }

            request.setStatus(RequestStatus.ACCEPTED);

            // Add student to team
            Team team = project.getTeam();
            if (team == null) {
                team = Team.builder()
                        .project(project)
                        .name(project.getTitle() + " Squad")
                        .build();
                team = teamRepository.save(team);
                project.setTeam(team);
            }

            if (!teamMemberRepository.existsByTeamIdAndUserId(team.getId(), request.getStudent().getId())) {
                TeamMember member = TeamMember.builder()
                        .team(team)
                        .user(request.getStudent())
                        .roleInTeam(request.getRoleAppliedFor())
                        .build();
                teamMemberRepository.save(member);

                project.setCurrentTeamSize(project.getCurrentTeamSize() + 1);
                if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
                    project.setStatus(ProjectStatus.IN_PROGRESS);
                }
                projectRepository.save(project);
            }

            // Notify student
            notificationService.sendNotification(
                    request.getStudent(),
                    "Collaboration Accepted!",
                    "Congratulations! You were accepted into '" + project.getTitle() + "' as " + request.getRoleAppliedFor() + ".",
                    NotificationType.TEAM,
                    project.getId()
            );

        } else {
            request.setStatus(RequestStatus.REJECTED);

            notificationService.sendNotification(
                    request.getStudent(),
                    "Collaboration Update",
                    "Your request for '" + project.getTitle() + "' was not accepted at this time.",
                    NotificationType.REQUEST,
                    project.getId()
            );
        }

        CollaborationRequest updated = collabRepository.save(request);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void cancelRequest(Long studentId, Long requestId) {
        CollaborationRequest request = collabRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("CollaborationRequest", "id", requestId));

        if (!request.getStudent().getId().equals(studentId)) {
            throw new ForbiddenException("You can only cancel your own collaboration requests");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Cannot cancel request with status: " + request.getStatus());
        }

        request.setStatus(RequestStatus.CANCELLED);
        collabRepository.save(request);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollabRequestDto> getMySentRequests(Long studentId) {
        return collabRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollabRequestDto> getReceivedRequestsForMyProjects(Long creatorId) {
        return collabRepository.findByProjectCreatorIdOrderByCreatedAtDesc(creatorId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollabRequestDto> getRequestsForProject(Long creatorId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        if (!project.getCreator().getId().equals(creatorId)) {
            throw new ForbiddenException("You can only view requests for projects you created");
        }

        return collabRepository.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private CollabRequestDto mapToDto(CollaborationRequest req) {
        UserProfileResponse studentProfile = userService.mapToProfileResponse(req.getStudent());

        return CollabRequestDto.builder()
                .id(req.getId())
                .projectId(req.getProject().getId())
                .projectTitle(req.getProject().getTitle())
                .student(studentProfile)
                .roleAppliedFor(req.getRoleAppliedFor())
                .message(req.getMessage())
                .status(req.getStatus())
                .createdAt(req.getCreatedAt())
                .respondedAt(req.getRespondedAt())
                .build();
    }
}
