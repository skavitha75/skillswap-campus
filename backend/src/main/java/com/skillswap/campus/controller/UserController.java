package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.user.AddInterestRequest;
import com.skillswap.campus.dto.user.AddSkillRequest;
import com.skillswap.campus.dto.user.SkillDto;
import com.skillswap.campus.dto.user.UpdateProfileRequest;
import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserProfileResponse response = userService.getCurrentUserProfile(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse response = userService.updateProfile(userPrincipal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", response));
    }

    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> getStudents(
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String department) {
        List<UserProfileResponse> response = userService.getAllStudents(skill, department);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getUserById(@PathVariable Long id) {
        UserProfileResponse response = userService.getUserProfile(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/skills")
    public ResponseEntity<ApiResponse<SkillDto>> addSkill(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody AddSkillRequest request) {
        SkillDto response = userService.addSkill(userPrincipal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Skill added successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/skills/{skillId}")
    public ResponseEntity<ApiResponse<SkillDto>> updateSkillLevel(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long skillId,
            @RequestBody java.util.Map<String, String> body) {
        String levelRaw = body.get("proficiencyLevel");
        if (levelRaw == null || levelRaw.isBlank()) {
            throw new com.skillswap.campus.exception.BadRequestException("proficiencyLevel is required");
        }
        com.skillswap.campus.entity.enums.ProficiencyLevel level;
        try {
            level = com.skillswap.campus.entity.enums.ProficiencyLevel.valueOf(levelRaw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new com.skillswap.campus.exception.BadRequestException("Invalid proficiencyLevel: " + levelRaw);
        }
        SkillDto response = userService.updateSkillLevel(userPrincipal.getId(), skillId, level);
        return ResponseEntity.ok(ApiResponse.success("Skill updated successfully", response));
    }

    @DeleteMapping("/skills/{skillId}")
    public ResponseEntity<ApiResponse<Void>> removeSkill(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long skillId) {
        userService.removeSkill(userPrincipal.getId(), skillId);
        return ResponseEntity.ok(ApiResponse.success("Skill removed successfully", null));
    }

    @GetMapping("/interests")
    public ResponseEntity<ApiResponse<Set<String>>> getMyInterests(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        Set<String> response = userService.getInterests(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/interests")
    public ResponseEntity<ApiResponse<Set<String>>> addInterest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody AddInterestRequest request) {
        Set<String> response = userService.addInterest(userPrincipal.getId(), request.getName());
        return new ResponseEntity<>(ApiResponse.success("Interest added successfully", response), HttpStatus.CREATED);
    }

    @DeleteMapping("/interests")
    public ResponseEntity<ApiResponse<Set<String>>> removeInterest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam String name) {
        Set<String> response = userService.removeInterest(userPrincipal.getId(), name);
        return ResponseEntity.ok(ApiResponse.success("Interest removed successfully", response));
    }
}
