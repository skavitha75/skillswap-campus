package com.skillswap.campus.dto.mentor;

import com.skillswap.campus.entity.enums.ProjectStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MentorProjectOverviewDto {
    private Long projectId;
    private String title;
    private String domain;
    private ProjectStatus status;
    private String creatorName;
    private String creatorEmail;
    private Integer currentTeamSize;
    private Integer maxTeamSize;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer progressPercentage;
    private LocalDate deadline;
}
