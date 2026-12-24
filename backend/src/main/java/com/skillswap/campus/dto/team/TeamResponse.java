package com.skillswap.campus.dto.team;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TeamResponse {
    private Long id;
    private Long projectId;
    private String projectTitle;
    private String name;
    private List<TeamMemberDto> members;
    private LocalDateTime createdAt;
}
