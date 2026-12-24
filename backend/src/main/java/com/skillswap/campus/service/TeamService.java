package com.skillswap.campus.service;

import com.skillswap.campus.dto.team.TeamResponse;

import java.util.List;

public interface TeamService {
    TeamResponse getTeamByProjectId(Long projectId);
    TeamResponse getTeamById(Long teamId);
    TeamResponse addMemberToTeam(Long creatorId, Long teamId, Long userId, String roleInTeam);
    TeamResponse removeMemberFromTeam(Long currentUserId, Long teamId, Long userId);
    List<TeamResponse> getMyTeams(Long userId);
}
