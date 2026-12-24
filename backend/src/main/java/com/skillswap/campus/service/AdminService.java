package com.skillswap.campus.service;

import com.skillswap.campus.dto.admin.AdminStatsResponse;
import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.enums.Role;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AdminService {
    AdminStatsResponse getPlatformStats();
    List<UserProfileResponse> getAllUsers();
    UserProfileResponse updateUserRole(Long adminId, Long targetUserId, Role newRole);
    PagedResponse<ProjectResponse> getAllProjects(Pageable pageable);
    void deleteProject(Long projectId);
}
