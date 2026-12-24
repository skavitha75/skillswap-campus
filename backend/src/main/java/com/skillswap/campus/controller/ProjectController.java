package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.CreateProjectRequest;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.project.UpdateProjectRequest;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<ProjectResponse>>> getAllProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        java.util.Set<String> allowedSortFields = java.util.Set.of(
                "createdAt", "updatedAt", "title", "deadline", "status", "domain", "maxTeamSize", "currentTeamSize"
        );
        String safeSortBy = allowedSortFields.contains(sortBy) ? sortBy : "createdAt";
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(safeSortBy).ascending() : Sort.by(safeSortBy).descending();
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);

        PagedResponse<ProjectResponse> response = projectService.getAllProjects(search, domain, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectResponse>> getProjectById(@PathVariable Long id) {
        ProjectResponse response = projectService.getProjectById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProjectResponse>> createProject(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateProjectRequest request) {
        ProjectResponse response = projectService.createProject(userPrincipal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Project created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectResponse>> updateProject(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateProjectRequest request) {
        ProjectResponse response = projectService.updateProject(userPrincipal.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Project updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProject(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        projectService.deleteProject(userPrincipal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Project deleted successfully", null));
    }

    @GetMapping("/my-projects")
    public ResponseEntity<ApiResponse<List<ProjectResponse>>> getMyProjects(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ProjectResponse> response = projectService.getMyProjects(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/matches")
    public ResponseEntity<ApiResponse<List<ProjectResponse>>> getSmartMatches(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ProjectResponse> response = projectService.getSmartMatchesForStudent(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Matching projects found", response));
    }
}
