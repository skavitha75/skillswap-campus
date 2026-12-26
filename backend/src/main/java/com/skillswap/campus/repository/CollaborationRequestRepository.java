package com.skillswap.campus.repository;

import com.skillswap.campus.entity.CollaborationRequest;
import com.skillswap.campus.entity.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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
    @Query("SELECT r FROM CollaborationRequest r WHERE " +
           "((r.requestType IS NULL OR r.requestType = com.skillswap.campus.entity.enums.RequestType.JOIN) AND r.student.id = :userId) OR " +
           "(r.requestType = com.skillswap.campus.entity.enums.RequestType.INVITE AND r.project.creator.id = :userId) " +
           "ORDER BY r.createdAt DESC")
    List<CollaborationRequest> findSentByUser(@Param("userId") Long userId);

    @Query("SELECT r FROM CollaborationRequest r WHERE " +
           "((r.requestType IS NULL OR r.requestType = com.skillswap.campus.entity.enums.RequestType.JOIN) AND r.project.creator.id = :userId) OR " +
           "(r.requestType = com.skillswap.campus.entity.enums.RequestType.INVITE AND r.student.id = :userId) " +
           "ORDER BY r.createdAt DESC")
    List<CollaborationRequest> findReceivedByUser(@Param("userId") Long userId);
}
