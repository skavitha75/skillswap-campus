package com.skillswap.campus.service;

import com.skillswap.campus.dto.mentor.MentorProjectOverviewDto;
import com.skillswap.campus.dto.mentor.MentorProjectProgressResponse;

import java.util.List;

public interface MentorService {
    List<MentorProjectOverviewDto> getProjectsOverview();
    MentorProjectProgressResponse getProjectProgress(Long projectId);
    void sendProjectFeedback(Long mentorId, Long projectId, String message);
}
