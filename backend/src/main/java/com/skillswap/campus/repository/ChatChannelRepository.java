package com.skillswap.campus.repository;

import com.skillswap.campus.entity.ChatChannel;
import com.skillswap.campus.entity.enums.ChannelType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatChannelRepository extends JpaRepository<ChatChannel, Long> {

    @Query("SELECT DISTINCT c FROM ChatChannel c JOIN c.participants p WHERE p.id = :userId ORDER BY c.createdAt DESC")
    List<ChatChannel> findByParticipantId(@Param("userId") Long userId);

    Optional<ChatChannel> findByProjectIdAndType(Long projectId, ChannelType type);

    @Query("SELECT c FROM ChatChannel c " +
           "JOIN c.participants p1 " +
           "JOIN c.participants p2 " +
           "WHERE c.type = :type AND p1.id = :userId1 AND p2.id = :userId2")
    Optional<ChatChannel> findDirectChannelBetween(@Param("type") ChannelType type,
                                                   @Param("userId1") Long userId1,
                                                   @Param("userId2") Long userId2);
}
