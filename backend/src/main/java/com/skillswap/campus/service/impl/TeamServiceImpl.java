package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.team.TeamMemberDto;
import com.skillswap.campus.dto.team.TeamResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.Team;
import com.skillswap.campus.entity.TeamMember;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.TeamRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.TeamService;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public TeamResponse getTeamByProjectId(Long projectId) {
        Team team = teamRepository.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found for project id: " + projectId));
        return mapToTeamResponse(team);
    }

    @Override
    @Transactional(readOnly = true)
    public TeamResponse getTeamById(Long teamId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", "id", teamId));
        return mapToTeamResponse(team);
    }

    @Override
    @Transactional
    public TeamResponse addMemberToTeam(Long creatorId, Long teamId, Long userId, String roleInTeam) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", "id", teamId));

        Project project = team.getProject();
        if (!project.getCreator().getId().equals(creatorId)) {
            throw new ForbiddenException("Only the project creator can add team members manually");
        }

        if (project.getCurrentTeamSize() >= project.getMaxTeamSize()) {
            throw new BadRequestException("Team is already at maximum capacity");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (teamMemberRepository.existsByTeamIdAndUserId(teamId, userId)) {
            throw new BadRequestException("User is already a member of this team");
        }

        TeamMember member = TeamMember.builder()
                .team(team)
                .user(user)
                .roleInTeam(roleInTeam != null && !roleInTeam.isBlank() ? roleInTeam.trim() : "MEMBER")
                .build();

        teamMemberRepository.save(member);

        project.setCurrentTeamSize(project.getCurrentTeamSize() + 1);
        projectRepository.save(project);

        return mapToTeamResponse(team);
    }

    @Override
    @Transactional
    public TeamResponse removeMemberFromTeam(Long currentUserId, Long teamId, Long userId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", "id", teamId));

        Project project = team.getProject();
        boolean isCreator = project.getCreator().getId().equals(currentUserId);
        boolean isSelf = currentUserId.equals(userId);

        if (!isCreator && !isSelf) {
            throw new ForbiddenException("You cannot remove other members unless you are the project creator");
        }

        // Leader cannot leave unless project is deleted
        if (project.getCreator().getId().equals(userId)) {
            throw new BadRequestException("Project creator cannot be removed from the team");
        }

        TeamMember member = teamMemberRepository.findByTeamIdAndUserId(teamId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("User is not a member of this team"));

        teamMemberRepository.delete(member);

        project.setCurrentTeamSize(Math.max(1, project.getCurrentTeamSize() - 1));
        projectRepository.save(project);

        return mapToTeamResponse(team);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TeamResponse> getMyTeams(Long userId) {
        List<TeamMember> userMemberships = teamMemberRepository.findByUserId(userId);
        return userMemberships.stream()
                .map(tm -> mapToTeamResponse(tm.getTeam()))
                .distinct()
                .collect(Collectors.toList());
    }

    private TeamResponse mapToTeamResponse(Team team) {
        List<TeamMemberDto> memberDtos = team.getMembers().stream()
                .map(m -> TeamMemberDto.builder()
                        .id(m.getId())
                        .user(userService.mapToProfileResponse(m.getUser()))
                        .roleInTeam(m.getRoleInTeam())
                        .joinedAt(m.getJoinedAt())
                        .build())
                .collect(Collectors.toList());

        return TeamResponse.builder()
                .id(team.getId())
                .projectId(team.getProject().getId())
                .projectTitle(team.getProject().getTitle())
                .name(team.getName())
                .members(memberDtos)
                .createdAt(team.getCreatedAt())
                .build();
    }
}
