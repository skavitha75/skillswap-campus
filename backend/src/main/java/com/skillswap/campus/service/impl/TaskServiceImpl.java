package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.task.CreateTaskRequest;
import com.skillswap.campus.dto.task.TaskDto;
import com.skillswap.campus.dto.task.UpdateTaskRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.Task;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.NotificationType;
import com.skillswap.campus.entity.enums.TaskStatus;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.TaskRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.NotificationService;
import com.skillswap.campus.service.TaskService;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Override
    @Transactional
    public TaskDto createTask(Long currentUserId, Long projectId, CreateTaskRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        // Ensure user is project creator or team member
        verifyTeamAccess(project, currentUserId);

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssigneeId()));
        }

        Task task = Task.builder()
                .project(project)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : TaskStatus.TODO)
                .priority(request.getPriority())
                .assignee(assignee)
                .dueDate(request.getDueDate())
                .build();

        Task savedTask = taskRepository.save(task);

        if (assignee != null && !assignee.getId().equals(currentUserId)) {
            notificationService.sendNotification(
                    assignee,
                    "New Task Assigned",
                    "You were assigned to task '" + task.getTitle() + "' in project '" + project.getTitle() + "'.",
                    NotificationType.TASK,
                    savedTask.getId()
            );
        }

        return mapToDto(savedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTask(Long currentUserId, Long taskId, UpdateTaskRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        verifyTeamAccess(task.getProject(), currentUserId);

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssigneeId()));
            task.setAssignee(assignee);
        }

        Task updatedTask = taskRepository.save(task);
        return mapToDto(updatedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTaskStatus(Long currentUserId, Long taskId, TaskStatus newStatus) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        verifyTeamAccess(task.getProject(), currentUserId);

        task.setStatus(newStatus);
        Task updatedTask = taskRepository.save(task);

        // Notify project creator if a member completed a task
        if (newStatus == TaskStatus.COMPLETED && !task.getProject().getCreator().getId().equals(currentUserId)) {
            notificationService.sendNotification(
                    task.getProject().getCreator(),
                    "Task Completed",
                    "Task '" + task.getTitle() + "' was marked as completed.",
                    NotificationType.TASK,
                    task.getId()
            );
        }

        return mapToDto(updatedTask);
    }

    @Override
    @Transactional
    public void deleteTask(Long currentUserId, Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        verifyTeamAccess(task.getProject(), currentUserId);
        taskRepository.delete(task);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getTasksByProjectId(Long projectId) {
        return taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getTasksAssignedToUser(Long userId) {
        return taskRepository.findByAssigneeIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private void verifyTeamAccess(Project project, Long userId) {
        boolean isCreator = project.getCreator().getId().equals(userId);
        boolean isMember = project.getTeam() != null &&
                teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), userId);

        if (!isCreator && !isMember) {
            throw new ForbiddenException("Only project team members can create or modify tasks");
        }
    }

    private TaskDto mapToDto(Task task) {
        UserProfileResponse assigneeProfile = task.getAssignee() != null ?
                userService.mapToProfileResponse(task.getAssignee()) : null;

        return TaskDto.builder()
                .id(task.getId())
                .projectId(task.getProject().getId())
                .projectTitle(task.getProject().getTitle())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .assignee(assigneeProfile)
                .dueDate(task.getDueDate())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
