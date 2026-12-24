package com.skillswap.campus.controller;

import com.skillswap.campus.dto.admin.AdminStatsResponse;
import com.skillswap.campus.dto.admin.UpdateUserRoleRequest;
import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getPlatformStats() {
        AdminStatsResponse stats = adminService.getPlatformStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> getAllUsers() {
        List<UserProfileResponse> users = adminService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateUserRole(
            @AuthenticationPrincipal UserPrincipal adminPrincipal,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        UserProfileResponse updated = adminService.updateUserRole(adminPrincipal.getId(), userId, request.getRole());
        return ResponseEntity.ok(ApiResponse.success("User role updated successfully", updated));
    }

    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<PagedResponse<ProjectResponse>>> getAllProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(1, size), 50),
                Sort.by("createdAt").descending()
        );
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllProjects(pageable)));
    }

    @DeleteMapping("/projects/{projectId}")
    public ResponseEntity<ApiResponse<Void>> deleteProject(@PathVariable Long projectId) {
        adminService.deleteProject(projectId);
        return ResponseEntity.ok(ApiResponse.success("Project removed by administrator", null));
    }
}
