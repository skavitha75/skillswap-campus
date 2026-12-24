package com.skillswap.campus.service;

import com.skillswap.campus.dto.task.CreateTaskRequest;
import com.skillswap.campus.dto.task.TaskDto;
import com.skillswap.campus.dto.task.UpdateTaskRequest;
import com.skillswap.campus.entity.enums.TaskStatus;

import java.util.List;

public interface TaskService {
    TaskDto createTask(Long currentUserId, Long projectId, CreateTaskRequest request);
    TaskDto updateTask(Long currentUserId, Long taskId, UpdateTaskRequest request);
    TaskDto updateTaskStatus(Long currentUserId, Long taskId, TaskStatus newStatus);
    void deleteTask(Long currentUserId, Long taskId);
    List<TaskDto> getTasksByProjectId(Long projectId);
    List<TaskDto> getTasksAssignedToUser(Long userId);
}
