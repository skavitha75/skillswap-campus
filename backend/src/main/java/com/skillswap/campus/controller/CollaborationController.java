package com.skillswap.campus.controller;

import com.skillswap.campus.dto.collaboration.CollabRequestDto;
import com.skillswap.campus.dto.collaboration.CreateCollabRequest;
import com.skillswap.campus.dto.collaboration.InviteStudentRequest;
import com.skillswap.campus.dto.collaboration.RespondCollabRequest;
import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.CollaborationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/collaborations")
@RequiredArgsConstructor
public class CollaborationController {

    private final CollaborationService collaborationService;

    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<CollabRequestDto>> sendRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateCollabRequest request) {
        CollabRequestDto response = collaborationService.sendRequest(userPrincipal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Collaboration request sent successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/invite")
    public ResponseEntity<ApiResponse<CollabRequestDto>> inviteStudent(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody InviteStudentRequest request) {
        CollabRequestDto response = collaborationService.inviteStudent(userPrincipal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Team invitation sent successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/respond")
    public ResponseEntity<ApiResponse<CollabRequestDto>> respondToRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @Valid @RequestBody RespondCollabRequest request) {
        CollabRequestDto response = collaborationService.respondToRequest(userPrincipal.getId(), id, request.getAccept());
        String msg = Boolean.TRUE.equals(request.getAccept()) ? "Collaboration request accepted" : "Collaboration request rejected";
        return ResponseEntity.ok(ApiResponse.success(msg, response));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        collaborationService.cancelRequest(userPrincipal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Collaboration request cancelled", null));
    }

    @GetMapping("/sent")
    public ResponseEntity<ApiResponse<List<CollabRequestDto>>> getMySentRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<CollabRequestDto> response = collaborationService.getMySentRequests(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/received")
    public ResponseEntity<ApiResponse<List<CollabRequestDto>>> getReceivedRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<CollabRequestDto> response = collaborationService.getReceivedRequestsForMyProjects(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<CollabRequestDto>>> getProjectRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId) {
        List<CollabRequestDto> response = collaborationService.getRequestsForProject(userPrincipal.getId(), projectId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
