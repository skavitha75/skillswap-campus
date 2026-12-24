package com.skillswap.campus.dto.project;

import com.skillswap.campus.entity.enums.ProjectStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateProjectRequest {

    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    private String description;
    private String domain;
    private ProjectStatus status;

    @Min(value = 1, message = "Max team size must be at least 1")
    private Integer maxTeamSize;

    private LocalDate deadline;
    private Set<String> requiredSkills;
    private String githubRepo;
    private String demoUrl;
}
