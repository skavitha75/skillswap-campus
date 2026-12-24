package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.team.TeamResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.TeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @GetMapping("/my-teams")
    public ResponseEntity<ApiResponse<List<TeamResponse>>> getMyTeams(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<TeamResponse> response = teamService.getMyTeams(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<TeamResponse>> getTeamByProjectId(@PathVariable Long projectId) {
        TeamResponse response = teamService.getTeamByProjectId(projectId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TeamResponse>> getTeamById(@PathVariable Long id) {
        TeamResponse response = teamService.getTeamById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<ApiResponse<TeamResponse>> addMember(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @RequestParam Long userId,
            @RequestParam(defaultValue = "MEMBER") String roleInTeam) {
        TeamResponse response = teamService.addMemberToTeam(userPrincipal.getId(), id, userId, roleInTeam);
        return ResponseEntity.ok(ApiResponse.success("Member added to team", response));
    }

    @DeleteMapping("/{id}/members/{userId}")
    public ResponseEntity<ApiResponse<TeamResponse>> removeMember(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @PathVariable Long userId) {
        TeamResponse response = teamService.removeMemberFromTeam(userPrincipal.getId(), id, userId);
        return ResponseEntity.ok(ApiResponse.success("Member removed from team", response));
    }
}
