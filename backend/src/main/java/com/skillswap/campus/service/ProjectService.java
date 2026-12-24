package com.skillswap.campus.service;

import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.CreateProjectRequest;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.project.UpdateProjectRequest;
import com.skillswap.campus.entity.enums.ProjectStatus;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProjectService {
    ProjectResponse createProject(Long creatorId, CreateProjectRequest request);
    ProjectResponse updateProject(Long userId, Long projectId, UpdateProjectRequest request);
    void deleteProject(Long userId, Long projectId);
    ProjectResponse getProjectById(Long projectId);
    PagedResponse<ProjectResponse> getAllProjects(String keyword, String domain, ProjectStatus status, Pageable pageable);
    List<ProjectResponse> getMyProjects(Long userId);
    List<ProjectResponse> getSmartMatchesForStudent(Long studentId);
}
