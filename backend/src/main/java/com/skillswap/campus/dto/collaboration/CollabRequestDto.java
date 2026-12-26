package com.skillswap.campus.dto.collaboration;

import com.skillswap.campus.dto.user.UserProfileResponse;
import com.skillswap.campus.entity.enums.RequestStatus;
import com.skillswap.campus.entity.enums.RequestType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollabRequestDto {
    private Long id;
    private Long projectId;
    private String projectTitle;
    private UserProfileResponse student;
    private String roleAppliedFor;
    private String message;
    private RequestStatus status;
    private RequestType requestType;
    private Long projectCreatorId;
    private String projectCreatorName;
    private LocalDateTime createdAt;
    private LocalDateTime respondedAt;
}
