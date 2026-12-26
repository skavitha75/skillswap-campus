package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.collaboration.CollabRequestDto;
import com.skillswap.campus.dto.collaboration.CreateCollabRequest;
import com.skillswap.campus.dto.collaboration.InviteStudentRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.*;
import com.skillswap.campus.entity.enums.NotificationType;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.entity.enums.RequestStatus;
import com.skillswap.campus.entity.enums.RequestType;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.*;
import com.skillswap.campus.service.ChatService;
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
    private final ChatService chatService;

    @Override
    @Transactional
    public CollabRequestDto sendRequest(Long studentId, CreateCollabRequest request) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", studentId));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        if (project.getCreator().getId().equals(studentId)) {
            throw new BadRequestException("You cannot apply to your own project");
        }

        if (project.getTeam() != null && teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), studentId)) {
            throw new BadRequestException("You are already an active member of this project team");
        }

        if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
            throw new BadRequestException("This project has reached its maximum team capacity");
        }

        if (collabRepository.existsByProjectIdAndStudentIdAndStatus(project.getId(), studentId, RequestStatus.PENDING)) {
            throw new BadRequestException("You already have an active pending collaboration request for this project");
        }

        CollaborationRequest collabRequest = CollaborationRequest.builder()
                .project(project)
                .student(student)
                .roleAppliedFor(request.getRoleAppliedFor().trim())
                .message(request.getMessage().trim())
                .status(RequestStatus.PENDING)
                .requestType(RequestType.JOIN)
                .build();

        CollaborationRequest saved = collabRepository.save(collabRequest);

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
    public CollabRequestDto inviteStudent(Long creatorId, InviteStudentRequest request) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        if (!project.getCreator().getId().equals(creatorId)) {
            throw new ForbiddenException("Only the project lead can invite students to this project");
        }

        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getStudentId()));

        if (student.getId().equals(creatorId)) {
            throw new BadRequestException("You cannot invite yourself to your own project");
        }

        if (project.getTeam() != null && teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), student.getId())) {
            throw new BadRequestException(student.getFullName() + " is already an active member of this project team");
        }

        if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
            throw new BadRequestException("This project has reached its maximum team capacity");
        }

        if (collabRepository.existsByProjectIdAndStudentIdAndStatus(project.getId(), student.getId(), RequestStatus.PENDING)) {
            throw new BadRequestException("There is already a pending request or invitation for this student on this project");
        }

        CollaborationRequest invite = CollaborationRequest.builder()
                .project(project)
                .student(student)
                .roleAppliedFor(request.getRoleAppliedFor().trim())
                .message(request.getMessage().trim())
                .status(RequestStatus.PENDING)
                .requestType(RequestType.INVITE)
                .build();

        CollaborationRequest saved = collabRepository.save(invite);

        notificationService.sendNotification(
                student,
                "New Team Invitation!",
                project.getCreator().getFullName() + " invited you to join '" + project.getTitle() + "' as " + request.getRoleAppliedFor() + ".",
                NotificationType.REQUEST,
                saved.getId()
        );

        return mapToDto(saved);
    }

    @Override
    @Transactional
    public CollabRequestDto respondToRequest(Long responderId, Long requestId, Boolean accept) {
        CollaborationRequest request = collabRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("CollaborationRequest", "id", requestId));

        Project project = request.getProject();
        RequestType type = request.getRequestType() != null ? request.getRequestType() : RequestType.JOIN;

        // Enforce who is allowed to respond based on request direction
        if (type == RequestType.JOIN) {
            if (!project.getCreator().getId().equals(responderId)) {
                throw new ForbiddenException("Only the project creator can respond to join requests");
            }
        } else {
            if (!request.getStudent().getId().equals(responderId)) {
                throw new ForbiddenException("Only the invited student can respond to this invitation");
            }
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

            // Ensure project team exists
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
                team.getMembers().add(member);

                project.setCurrentTeamSize(project.getCurrentTeamSize() + 1);
                if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
                    project.setStatus(ProjectStatus.IN_PROGRESS);
                }
                projectRepository.save(project);
            }

            // Automatically create/sync the project group chat channel so all team members can chat right away
            chatService.syncProjectChannel(project);

            // Notify both student and project creator
            if (type == RequestType.JOIN) {
                notificationService.sendNotification(
                        request.getStudent(),
                        "Collaboration Accepted!",
                        "Congratulations! You were accepted into '" + project.getTitle() + "' as " + request.getRoleAppliedFor() + ". Group chat is ready!",
                        NotificationType.TEAM,
                        project.getId()
                );
            } else {
                notificationService.sendNotification(
                        project.getCreator(),
                        "Invitation Accepted!",
                        request.getStudent().getFullName() + " accepted your invitation and joined '" + project.getTitle() + "' group chat!",
                        NotificationType.TEAM,
                        project.getId()
                );
            }

        } else {
            request.setStatus(RequestStatus.REJECTED);

            User recipient = type == RequestType.JOIN ? request.getStudent() : project.getCreator();
            String msg = type == RequestType.JOIN
                    ? "Your request for '" + project.getTitle() + "' was not accepted at this time."
                    : request.getStudent().getFullName() + " declined your invitation to join '" + project.getTitle() + "'.";

            notificationService.sendNotification(
                    recipient,
                    "Collaboration Update",
                    msg,
                    NotificationType.REQUEST,
                    project.getId()
            );
        }

        CollaborationRequest updated = collabRepository.save(request);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void cancelRequest(Long requesterId, Long requestId) {
        CollaborationRequest request = collabRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("CollaborationRequest", "id", requestId));

        RequestType type = request.getRequestType() != null ? request.getRequestType() : RequestType.JOIN;
        boolean allowed = type == RequestType.JOIN
                ? request.getStudent().getId().equals(requesterId)
                : request.getProject().getCreator().getId().equals(requesterId);

        if (!allowed) {
            throw new ForbiddenException("You can only cancel requests or invitations you sent");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Cannot cancel request with status: " + request.getStatus());
        }

        request.setStatus(RequestStatus.CANCELLED);
        collabRepository.save(request);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollabRequestDto> getMySentRequests(Long userId) {
        return collabRepository.findSentByUser(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollabRequestDto> getReceivedRequestsForMyProjects(Long userId) {
        return collabRepository.findReceivedByUser(userId).stream()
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
        RequestType type = req.getRequestType() != null ? req.getRequestType() : RequestType.JOIN;

        return CollabRequestDto.builder()
                .id(req.getId())
                .projectId(req.getProject().getId())
                .projectTitle(req.getProject().getTitle())
                .student(studentProfile)
                .roleAppliedFor(req.getRoleAppliedFor())
                .message(req.getMessage())
                .status(req.getStatus())
                .requestType(type)
                .projectCreatorId(req.getProject().getCreator().getId())
                .projectCreatorName(req.getProject().getCreator().getFullName())
                .createdAt(req.getCreatedAt())
                .respondedAt(req.getRespondedAt())
                .build();
    }
}
