package com.skillswap.campus.service;

import com.skillswap.campus.dto.collaboration.CollabRequestDto;
import com.skillswap.campus.dto.collaboration.CreateCollabRequest;

import java.util.List;

public interface CollaborationService {
    CollabRequestDto sendRequest(Long studentId, CreateCollabRequest request);
    CollabRequestDto respondToRequest(Long creatorId, Long requestId, Boolean accept);
    void cancelRequest(Long studentId, Long requestId);
    List<CollabRequestDto> getMySentRequests(Long studentId);
    List<CollabRequestDto> getReceivedRequestsForMyProjects(Long creatorId);
    List<CollabRequestDto> getRequestsForProject(Long creatorId, Long projectId);
}
