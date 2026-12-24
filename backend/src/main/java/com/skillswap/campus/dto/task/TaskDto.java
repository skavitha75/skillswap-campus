package com.skillswap.campus.dto.task;

import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.enums.TaskPriority;
import com.skillswap.campus.entity.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskDto {
    private Long id;
    private Long projectId;
    private String projectTitle;
    private String title;
    private String description;
    private TaskStatus status;
    private TaskPriority priority;
    private UserProfileResponse assignee;
    private LocalDate dueDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
