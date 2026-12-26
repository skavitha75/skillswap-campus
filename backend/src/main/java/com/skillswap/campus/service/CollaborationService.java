package com.skillswap.campus.service;

import com.skillswap.campus.dto.collaboration.CollabRequestDto;
import com.skillswap.campus.dto.collaboration.CreateCollabRequest;
import com.skillswap.campus.dto.collaboration.InviteStudentRequest;

import java.util.List;

public interface CollaborationService {
    CollabRequestDto sendRequest(Long studentId, CreateCollabRequest request);
    CollabRequestDto inviteStudent(Long creatorId, InviteStudentRequest request);
    CollabRequestDto respondToRequest(Long responderId, Long requestId, Boolean accept);
    void cancelRequest(Long requesterId, Long requestId);
    List<CollabRequestDto> getMySentRequests(Long userId);
    List<CollabRequestDto> getReceivedRequestsForMyProjects(Long userId);
    List<CollabRequestDto> getRequestsForProject(Long creatorId, Long projectId);
}
