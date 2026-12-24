package com.skillswap.campus.dto.mentor;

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
public class MentorFeedbackRequest {

    @NotBlank(message = "Feedback message is required")
    @Size(min = 5, max = 2000, message = "Feedback message must be between 5 and 2000 characters")
    private String message;
}
