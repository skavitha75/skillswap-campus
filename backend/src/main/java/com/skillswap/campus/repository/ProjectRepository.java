package com.skillswap.campus.repository;

import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.enums.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long>, JpaSpecificationExecutor<Project> {

    List<Project> findByCreatorIdOrderByCreatedAtDesc(Long creatorId);

    List<Project> findByStatusOrderByCreatedAtDesc(ProjectStatus status);

    @Query("SELECT p FROM Project p WHERE " +
           "(:keyword IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%'))) AND " +
           "(:domain IS NULL OR LOWER(p.domain) = LOWER(CAST(:domain AS string))) AND " +
           "(:status IS NULL OR p.status = :status)")
    Page<Project> searchProjects(@Param("keyword") String keyword,
                                 @Param("domain") String domain,
                                 @Param("status") ProjectStatus status,
                                 Pageable pageable);

    @Query("SELECT DISTINCT p FROM Project p JOIN p.requiredSkills s WHERE LOWER(s) = LOWER(:skill)")
    List<Project> findByRequiredSkill(@Param("skill") String skill);

    @Query("SELECT COUNT(DISTINCT p.id) FROM Project p " +
           "LEFT JOIN p.team t " +
           "LEFT JOIN t.members tm " +
           "WHERE p.status = :status " +
           "AND (p.creator.id = :userId OR tm.user.id = :userId)")
    long countProjectsByUserAndStatus(@Param("userId") Long userId, @Param("status") ProjectStatus status);
}
