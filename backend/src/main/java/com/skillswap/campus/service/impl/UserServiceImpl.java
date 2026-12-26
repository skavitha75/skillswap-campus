package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.user.AddSkillRequest;
import com.skillswap.campus.dto.user.SkillDto;
import com.skillswap.campus.dto.user.UpdateProfileRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.Skill;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ProficiencyLevel;
import com.skillswap.campus.entity.enums.ProjectStatus;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.ReviewRepository;
import com.skillswap.campus.repository.SkillRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final ReviewRepository reviewRepository;
    private final ProjectRepository projectRepository;

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return mapToProfileResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(Long currentUserId) {
        return getUserProfile(currentUserId);
    }

    @Override
    @Transactional
    public UserProfileResponse updateProfile(Long currentUserId, UpdateProfileRequest request) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getDepartment() != null) {
            user.setDepartment(request.getDepartment());
        }
        if (request.getYearOfStudy() != null) {
            user.setYearOfStudy(request.getYearOfStudy());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio());
        }
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(validateOptionalAvatarUrl(request.getAvatarUrl()));
        }
        if (request.getGithubUrl() != null) {
            user.setGithubUrl(validateOptionalHttpUrl(request.getGithubUrl(), "GitHub URL"));
        }
        if (request.getLinkedinUrl() != null) {
            user.setLinkedinUrl(validateOptionalHttpUrl(request.getLinkedinUrl(), "LinkedIn URL"));
        }
        if (request.getPortfolioUrl() != null) {
            user.setPortfolioUrl(validateOptionalHttpUrl(request.getPortfolioUrl(), "Portfolio URL"));
        }
        if (request.getAvailability() != null && !request.getAvailability().isBlank()) {
            user.setAvailability(request.getAvailability().trim());
        }
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            user.setLocation(request.getLocation().trim());
        }
        if (request.getInterests() != null) {
            Set<String> normalized = request.getInterests().stream()
                    .filter(i -> i != null && !i.isBlank())
                    .map(String::trim)
                    .collect(Collectors.toSet());
            user.setInterests(normalized);
        }

        User updatedUser = userRepository.save(user);
        return mapToProfileResponse(updatedUser);
    }

    @Override
    @Transactional
    public SkillDto addSkill(Long currentUserId, AddSkillRequest request) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));

        if (skillRepository.existsByUserIdAndNameIgnoreCase(currentUserId, request.getName().trim())) {
            throw new BadRequestException("Skill already exists in your profile: " + request.getName());
        }

        Skill skill = Skill.builder()
                .user(user)
                .name(request.getName().trim())
                .category(request.getCategory().trim())
                .proficiencyLevel(request.getProficiencyLevel())
                .build();

        Skill savedSkill = skillRepository.save(skill);

        return SkillDto.builder()
                .id(savedSkill.getId())
                .name(savedSkill.getName())
                .category(savedSkill.getCategory())
                .proficiencyLevel(savedSkill.getProficiencyLevel())
                .build();
    }

    @Override
    @Transactional
    public SkillDto updateSkillLevel(Long currentUserId, Long skillId, ProficiencyLevel proficiencyLevel) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", skillId));

        if (!skill.getUser().getId().equals(currentUserId)) {
            throw new BadRequestException("You can only update skills on your own profile");
        }
        if (proficiencyLevel == null) {
            throw new BadRequestException("Proficiency level is required");
        }

        skill.setProficiencyLevel(proficiencyLevel);
        Skill saved = skillRepository.save(skill);

        return SkillDto.builder()
                .id(saved.getId())
                .name(saved.getName())
                .category(saved.getCategory())
                .proficiencyLevel(saved.getProficiencyLevel())
                .build();
    }

    @Override
    @Transactional
    public void removeSkill(Long currentUserId, Long skillId) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", skillId));

        if (!skill.getUser().getId().equals(currentUserId)) {
            throw new BadRequestException("You can only remove skills from your own profile");
        }

        skillRepository.delete(skill);
    }

    @Override
    @Transactional(readOnly = true)
    public Set<String> getInterests(Long currentUserId) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));
        return new HashSet<>(user.getInterests());
    }

    @Override
    @Transactional
    public Set<String> addInterest(Long currentUserId, String interestName) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));

        String trimmed = interestName == null ? "" : interestName.trim();
        if (trimmed.isEmpty()) {
            throw new BadRequestException("Interest name cannot be blank");
        }
        boolean exists = user.getInterests().stream().anyMatch(i -> i.equalsIgnoreCase(trimmed));
        if (exists) {
            throw new BadRequestException("Interest already exists in your profile: " + trimmed);
        }
        user.getInterests().add(trimmed);
        userRepository.save(user);
        return new HashSet<>(user.getInterests());
    }

    @Override
    @Transactional
    public Set<String> removeInterest(Long currentUserId, String interestName) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));

        String trimmed = interestName == null ? "" : interestName.trim();
        boolean removed = user.getInterests().removeIf(i -> i.equalsIgnoreCase(trimmed));
        if (!removed) {
            throw new ResourceNotFoundException("Interest not found in profile: " + trimmed);
        }
        userRepository.save(user);
        return new HashSet<>(user.getInterests());
    }

    private String validateOptionalAvatarUrl(String rawUrl) {
        String trimmed = rawUrl.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        if (trimmed.startsWith("data:image/")) {
            boolean allowedPrefix = trimmed.startsWith("data:image/jpeg;base64,")
                    || trimmed.startsWith("data:image/jpg;base64,")
                    || trimmed.startsWith("data:image/png;base64,")
                    || trimmed.startsWith("data:image/webp;base64,")
                    || trimmed.startsWith("data:image/gif;base64,");
            if (!allowedPrefix) {
                throw new BadRequestException("Uploaded avatar must be a PNG, JPG, WEBP, or GIF image");
            }
            if (trimmed.length() > 500_000) {
                throw new BadRequestException("Uploaded avatar image is too large (max ~350 KB after compression)");
            }
            return trimmed;
        }
        return validateOptionalHttpUrl(trimmed, "Avatar URL");
    }

    private String validateOptionalHttpUrl(String rawUrl, String fieldName) {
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

    @Override
    @Transactional(readOnly = true)
    public List<UserProfileResponse> getAllStudents(String skill, String department) {
        List<User> users = userRepository.findAll();

        return users.stream()
                .filter(u -> department == null || department.isBlank() ||
                        (u.getDepartment() != null && u.getDepartment().equalsIgnoreCase(department)))
                .filter(u -> {
                    if (skill == null || skill.isBlank()) return true;
                    return u.getSkills().stream()
                            .anyMatch(s -> s.getName().equalsIgnoreCase(skill));
                })
                .map(this::mapToProfileResponse)
                .collect(Collectors.toList());
    }

    @Override
    public UserProfileResponse mapToProfileResponse(User user) {
        List<SkillDto> skillDtos = user.getSkills().stream()
                .map(s -> SkillDto.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .category(s.getCategory())
                        .proficiencyLevel(s.getProficiencyLevel())
                        .build())
                .collect(Collectors.toList());

        Double avgRating = reviewRepository.getAverageRatingForUser(user.getId());
        long completedProjectsCount = projectRepository.countProjectsByUserAndStatus(
                user.getId(), ProjectStatus.COMPLETED
        );

        return UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .department(user.getDepartment())
                .yearOfStudy(user.getYearOfStudy())
                .bio(user.getBio())
                .avatarUrl(user.getAvatarUrl())
                .githubUrl(user.getGithubUrl())
                .linkedinUrl(user.getLinkedinUrl())
                .portfolioUrl(user.getPortfolioUrl())
                .availability(user.getAvailability() != null ? user.getAvailability() : "Available (15+ hrs/wk)")
                .location(user.getLocation() != null ? user.getLocation() : "Campus")
                .role(user.getRole())
                .skills(skillDtos)
                .interests(new HashSet<>(user.getInterests()))
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 5.0)
                .completedProjectsCount(Math.toIntExact(completedProjectsCount))
                .createdAt(user.getCreatedAt())
                .build();
    }
}
