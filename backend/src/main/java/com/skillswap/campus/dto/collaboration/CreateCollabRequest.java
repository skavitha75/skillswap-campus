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
public class CreateCollabRequest {

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotBlank(message = "Role applied for is required")
    private String roleAppliedFor;

    @NotBlank(message = "Pitch message is required")
    private String message;
}
