package com.skillswap.campus.repository;

import com.skillswap.campus.entity.SharedFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SharedFileRepository extends JpaRepository<SharedFile, Long> {
    List<SharedFile> findByProjectIdOrderByCreatedAtDesc(Long projectId);
}
