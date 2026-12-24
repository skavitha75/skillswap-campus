package com.skillswap.campus.dto.project;

import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.enums.ProjectStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectResponse {
    private Long id;
    private String title;
    private String description;
    private String domain;
    private ProjectStatus status;
    private Integer maxTeamSize;
    private Integer currentTeamSize;
    private LocalDate deadline;
    private UserProfileResponse creator;
    private Set<String> requiredSkills;
    private String githubRepo;
    private String demoUrl;
    private Long teamId;
    private String teamName;
    private Integer completedTasksCount;
    private Integer totalTasksCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
