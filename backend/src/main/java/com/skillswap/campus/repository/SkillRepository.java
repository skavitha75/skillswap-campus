package com.skillswap.campus.repository;

import com.skillswap.campus.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    List<Skill> findByUserId(Long userId);
    List<Skill> findByNameIgnoreCase(String name);
    boolean existsByUserIdAndNameIgnoreCase(Long userId, String name);
}
