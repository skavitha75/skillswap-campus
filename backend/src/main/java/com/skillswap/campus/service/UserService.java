package com.skillswap.campus.service;

import com.skillswap.campus.dto.user.AddSkillRequest;
import com.skillswap.campus.dto.user.SkillDto;
import com.skillswap.campus.dto.user.UpdateProfileRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.User;

import java.util.List;
import java.util.Set;

public interface UserService {
    UserProfileResponse getUserProfile(Long userId);
    UserProfileResponse getCurrentUserProfile(Long currentUserId);
    UserProfileResponse updateProfile(Long currentUserId, UpdateProfileRequest request);
    SkillDto addSkill(Long currentUserId, AddSkillRequest request);
    SkillDto updateSkillLevel(Long currentUserId, Long skillId, com.skillswap.campus.entity.enums.ProficiencyLevel proficiencyLevel);
    void removeSkill(Long currentUserId, Long skillId);
    Set<String> getInterests(Long currentUserId);
    Set<String> addInterest(Long currentUserId, String interestName);
    Set<String> removeInterest(Long currentUserId, String interestName);
    List<UserProfileResponse> getAllStudents(String skill, String department);
    UserProfileResponse mapToProfileResponse(User user);
}
