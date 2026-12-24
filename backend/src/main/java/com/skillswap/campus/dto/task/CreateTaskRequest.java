package com.skillswap.campus.dto.task;

import com.skillswap.campus.entity.enums.TaskPriority;
import com.skillswap.campus.entity.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateTaskRequest {

    @NotBlank(message = "Task title is required")
    @Size(min = 2, max = 200, message = "Title must be between 2 and 200 characters")
    private String title;

    private String description;

    @Builder.Default
    private TaskStatus status = TaskStatus.TODO;

    @NotNull(message = "Task priority is required")
    @Builder.Default
    private TaskPriority priority = TaskPriority.MEDIUM;

    private Long assigneeId;

    private LocalDate dueDate;
}
