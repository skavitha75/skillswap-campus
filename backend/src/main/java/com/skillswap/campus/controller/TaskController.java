package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.task.CreateTaskRequest;
import com.skillswap.campus.dto.task.TaskDto;
import com.skillswap.campus.dto.task.UpdateTaskRequest;
import com.skillswap.campus.dto.task.UpdateTaskStatusRequest;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<TaskDto>>> getTasksByProject(@PathVariable Long projectId) {
        List<TaskDto> response = taskService.getTasksByProjectId(projectId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<TaskDto>> createTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId,
            @Valid @RequestBody CreateTaskRequest request) {
        TaskDto response = taskService.createTask(userPrincipal.getId(), projectId, request);
        return new ResponseEntity<>(ApiResponse.success("Task created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDto>> updateTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateTaskRequest request) {
        TaskDto response = taskService.updateTask(userPrincipal.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", response));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TaskDto>> updateTaskStatus(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateTaskStatusRequest request) {
        TaskDto response = taskService.updateTaskStatus(userPrincipal.getId(), id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Task status updated", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        taskService.deleteTask(userPrincipal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully", null));
    }

    @GetMapping("/my-assigned")
    public ResponseEntity<ApiResponse<List<TaskDto>>> getMyAssignedTasks(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<TaskDto> response = taskService.getTasksAssignedToUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
