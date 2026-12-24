package com.skillswap.campus.dto.collaboration;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RespondCollabRequest {

    @NotNull(message = "Decision (accept=true, reject=false) is required")
    private Boolean accept;
}
