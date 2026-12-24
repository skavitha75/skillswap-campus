package com.skillswap.campus.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalStudents;
    private long totalMentors;
    private long totalAdmins;
    private long totalProjects;
    private long openProjects;
    private long inProgressProjects;
    private long completedProjects;
    private long totalTeams;
    private long totalTasks;
    private long pendingRequests;
    private long totalReviews;
}
