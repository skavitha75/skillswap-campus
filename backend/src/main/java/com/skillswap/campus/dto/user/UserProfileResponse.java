package com.skillswap.campus.dto.user;

import com.skillswap.campus.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfileResponse {
    private Long id;
    private String email;
    private String fullName;
    private String department;
    private String yearOfStudy;
    private String bio;
    private String avatarUrl;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private String availability;
    private String location;
    private Role role;
    private List<SkillDto> skills;
    private Set<String> interests;
    private Double averageRating;
    private Integer completedProjectsCount;
    private LocalDateTime createdAt;
}
