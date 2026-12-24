package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.mentor.MentorProjectOverviewDto;
import com.skillswap.campus.dto.mentor.MentorProjectProgressResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.TeamMember;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.NotificationType;
import com.skillswap.campus.entity.enums.TaskStatus;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.MentorService;
import com.skillswap.campus.service.NotificationService;
import com.skillswap.campus.service.ReviewService;
import com.skillswap.campus.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MentorServiceImpl implements MentorService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskService taskService;
    private final ReviewService reviewService;
    private final NotificationService notificationService;

    @Override
    @Transactional(readOnly = true)
    public List<MentorProjectOverviewDto> getProjectsOverview() {
        return projectRepository.findAll().stream()
                .map(this::mapToOverview)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MentorProjectProgressResponse getProjectProgress(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        return MentorProjectProgressResponse.builder()
                .summary(mapToOverview(project))
                .tasks(taskService.getTasksByProjectId(projectId))
                .reviews(reviewService.getReviewsForProject(projectId))
                .build();
    }

    @Override
    @Transactional
    public void sendProjectFeedback(Long mentorId, Long projectId, String message) {
        User mentor = userRepository.findById(mentorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", mentorId));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        Set<User> recipients = new HashSet<>();
        recipients.add(project.getCreator());
        if (project.getTeam() != null) {
            for (TeamMember member : project.getTeam().getMembers()) {
                recipients.add(member.getUser());
            }
        }

        String title = "Mentor Feedback: " + project.getTitle();
        String body = mentor.getFullName() + ": " + message.trim();
        for (User recipient : recipients) {
            if (!recipient.getId().equals(mentorId)) {
                notificationService.sendNotification(
                        recipient,
                        title,
                        body,
                        NotificationType.SYSTEM,
                        project.getId()
                );
            }
        }
    }

    private MentorProjectOverviewDto mapToOverview(Project project) {
        int totalTasks = project.getTasks().size();
        int completedTasks = (int) project.getTasks().stream()
                .filter(t -> t.getStatus() == TaskStatus.COMPLETED)
                .count();
        int progress = totalTasks == 0 ? 0 : Math.round((completedTasks * 100.0f) / totalTasks);

        return MentorProjectOverviewDto.builder()
                .projectId(project.getId())
                .title(project.getTitle())
                .domain(project.getDomain())
                .status(project.getStatus())
                .creatorName(project.getCreator().getFullName())
                .creatorEmail(project.getCreator().getEmail())
                .currentTeamSize(project.getCurrentTeamSize())
                .maxTeamSize(project.getMaxTeamSize())
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .progressPercentage(progress)
                .deadline(project.getDeadline())
                .build();
    }
}
