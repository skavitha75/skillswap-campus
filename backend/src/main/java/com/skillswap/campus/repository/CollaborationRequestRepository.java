package com.skillswap.campus.repository;

import com.skillswap.campus.entity.CollaborationRequest;
import com.skillswap.campus.entity.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CollaborationRequestRepository extends JpaRepository<CollaborationRequest, Long> {
    List<CollaborationRequest> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<CollaborationRequest> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    List<CollaborationRequest> findByProjectCreatorIdOrderByCreatedAtDesc(Long creatorId);
    Optional<CollaborationRequest> findByProjectIdAndStudentIdAndStatus(Long projectId, Long studentId, RequestStatus status);
    boolean existsByProjectIdAndStudentIdAndStatus(Long projectId, Long studentId, RequestStatus status);
}
