package com.skillswap.campus.dto.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddInterestRequest {

    @NotBlank(message = "Interest name is required")
    @Size(min = 2, max = 80, message = "Interest must be between 2 and 80 characters")
    private String name;
}
