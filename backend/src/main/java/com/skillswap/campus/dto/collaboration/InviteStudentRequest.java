package com.skillswap.campus.dto.collaboration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InviteStudentRequest {

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotBlank(message = "Role is required")
    private String roleAppliedFor;

    @NotBlank(message = "Invitation message is required")
    private String message;
}
