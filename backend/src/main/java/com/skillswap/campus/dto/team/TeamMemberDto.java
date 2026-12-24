package com.skillswap.campus.dto.team;

import com.skillswap.campus.dto.user.UserProfileResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TeamMemberDto {
    private Long id;
    private UserProfileResponse user;
    private String roleInTeam;
    private LocalDateTime joinedAt;
}
