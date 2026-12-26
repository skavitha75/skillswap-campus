package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.common.PagedResponse;
import com.skillswap.campus.dto.project.CreateProjectRequest;
import com.skillswap.campus.dto.project.ProjectResponse;
import com.skillswap.campus.dto.project.UpdateProjectRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.Team;
import com.skillswap.campus.entity.TeamMember;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.entity.enums.TaskStatus;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.TeamRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.ChatService;
import com.skillswap.campus.service.ProjectService;
import com.skillswap.campus.service.UserService;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserService userService;
    private final ChatService chatService;

    @Override
    @Transactional
    public ProjectResponse createProject(Long creatorId, CreateProjectRequest request) {
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", creatorId));

        Project project = Project.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .domain(request.getDomain().trim())
                .status(ProjectStatus.OPEN)
                .maxTeamSize(request.getMaxTeamSize())
                .currentTeamSize(1)
                .deadline(request.getDeadline())
                .creator(creator)
                .requiredSkills(request.getRequiredSkills() != null ? request.getRequiredSkills() : new HashSet<>())
                .githubRepo(validateOptionalHttpUrl(request.getGithubRepo(), "GitHub repository URL"))
                .demoUrl(validateOptionalHttpUrl(request.getDemoUrl(), "Demo URL"))
                .build();

        Project savedProject = projectRepository.save(project);

        // Automatically create project team and add creator as leader
        Team team = Team.builder()
                .project(savedProject)
                .name(savedProject.getTitle() + " Squad")
                .build();
        Team savedTeam = teamRepository.save(team);

        TeamMember leader = TeamMember.builder()
                .team(savedTeam)
                .user(creator)
                .roleInTeam("LEADER")
                .build();
        teamMemberRepository.save(leader);

        savedProject.setTeam(savedTeam);

        // Automatically create and sync the project's group chat channel
        chatService.syncProjectChannel(savedProject);

        return mapToProjectResponse(savedProject);
    }

    @Override
    @Transactional
    public ProjectResponse updateProject(Long userId, Long projectId, UpdateProjectRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        // Authorization check: Only creator can update
        if (!project.getCreator().getId().equals(userId)) {
            throw new ForbiddenException("You can only modify projects you created");
        }

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            project.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            project.setDescription(request.getDescription().trim());
        }
        if (request.getDomain() != null && !request.getDomain().isBlank()) {
            project.setDomain(request.getDomain().trim());
        }
        if (request.getStatus() != null) {
            project.setStatus(request.getStatus());
        }
        if (request.getMaxTeamSize() != null) {
            project.setMaxTeamSize(request.getMaxTeamSize());
        }
        if (request.getDeadline() != null) {
            project.setDeadline(request.getDeadline());
        }
        if (request.getRequiredSkills() != null) {
            project.setRequiredSkills(request.getRequiredSkills());
        }
        if (request.getGithubRepo() != null) {
            project.setGithubRepo(validateOptionalHttpUrl(request.getGithubRepo(), "GitHub repository URL"));
        }
        if (request.getDemoUrl() != null) {
            project.setDemoUrl(validateOptionalHttpUrl(request.getDemoUrl(), "Demo URL"));
        }

        Project updatedProject = projectRepository.save(project);
        return mapToProjectResponse(updatedProject);
    }

    @Override
    @Transactional
    public void deleteProject(Long userId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        if (!project.getCreator().getId().equals(userId)) {
            throw new ForbiddenException("You can only delete projects you created");
        }

        projectRepository.delete(project);
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));
        return mapToProjectResponse(project);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ProjectResponse> getAllProjects(String keyword, String domain, ProjectStatus status, Pageable pageable) {
        Specification<Project> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }
            if (domain != null && !domain.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("domain")), domain.trim().toLowerCase()));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Project> projectPage = projectRepository.findAll(spec, pageable);

        List<ProjectResponse> responses = projectPage.getContent().stream()
                .map(this::mapToProjectResponse)
                .collect(Collectors.toList());

        return PagedResponse.<ProjectResponse>builder()
                .content(responses)
                .page(projectPage.getNumber())
                .size(projectPage.getSize())
                .totalElements(projectPage.getTotalElements())
                .totalPages(projectPage.getTotalPages())
                .last(projectPage.isLast())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getMyProjects(Long userId) {
        List<Project> projects = projectRepository.findByCreatorIdOrderByCreatedAtDesc(userId);
        return projects.stream().map(this::mapToProjectResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getSmartMatchesForStudent(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", studentId));

        Set<String> studentSkills = student.getSkills().stream()
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());

        Set<String> studentInterests = student.getInterests().stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        List<Project> openProjects = projectRepository.findByStatusOrderByCreatedAtDesc(ProjectStatus.OPEN);

        // Sort by skill overlap (weighted) + interest/domain alignment descending
        return openProjects.stream()
                .filter(p -> !p.getCreator().getId().equals(studentId)) // don't recommend own project
                .sorted((p1, p2) -> Long.compare(
                        computeMatchScore(p2, studentSkills, studentInterests),
                        computeMatchScore(p1, studentSkills, studentInterests)
                ))
                .map(this::mapToProjectResponse)
                .collect(Collectors.toList());
    }

    private long computeMatchScore(Project project, Set<String> studentSkills, Set<String> studentInterests) {
        long skillOverlap = project.getRequiredSkills().stream()
                .filter(s -> studentSkills.contains(s.toLowerCase()))
                .count();
        String domainLower = project.getDomain().toLowerCase();
        boolean interestHit = studentInterests.stream()
                .anyMatch(i -> domainLower.contains(i) || i.contains(domainLower));
        return skillOverlap * 2L + (interestHit ? 1L : 0L);
    }

    private String validateOptionalHttpUrl(String rawUrl, String fieldName) {
        if (rawUrl == null) {
            return null;
        }
        String trimmed = rawUrl.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        try {
            URI uri = new URI(trimmed);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
                throw new BadRequestException(fieldName + " must use http:// or https://");
            }
            return trimmed;
        } catch (URISyntaxException ex) {
            throw new BadRequestException(fieldName + " is not a valid URL");
        }
    }

    private ProjectResponse mapToProjectResponse(Project project) {
        UserProfileResponse creatorProfile = userService.mapToProfileResponse(project.getCreator());

        long completedTasks = project.getTasks().stream()
                .filter(t -> t.getStatus() == TaskStatus.COMPLETED)
                .count();

        return ProjectResponse.builder()
                .id(project.getId())
                .title(project.getTitle())
                .description(project.getDescription())
                .domain(project.getDomain())
                .status(project.getStatus())
                .maxTeamSize(project.getMaxTeamSize())
                .currentTeamSize(project.getCurrentTeamSize())
                .deadline(project.getDeadline())
                .creator(creatorProfile)
                .requiredSkills(project.getRequiredSkills())
                .githubRepo(project.getGithubRepo())
                .demoUrl(project.getDemoUrl())
                .teamId(project.getTeam() != null ? project.getTeam().getId() : null)
                .teamName(project.getTeam() != null ? project.getTeam().getName() : null)
                .completedTasksCount((int) completedTasks)
                .totalTasksCount(project.getTasks().size())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }
}
