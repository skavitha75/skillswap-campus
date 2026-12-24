package com.skillswap.campus.dto.mentor;

import com.skillswap.campus.dto.review.ReviewDto;
import com.skillswap.campus.dto.task.TaskDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MentorProjectProgressResponse {
    private MentorProjectOverviewDto summary;
    private List<TaskDto> tasks;
    private List<ReviewDto> reviews;
}
