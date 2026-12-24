package com.skillswap.campus.repository;

import com.skillswap.campus.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByChannelIdOrderByCreatedAtAsc(Long channelId);
    Optional<ChatMessage> findTopByChannelIdOrderByCreatedAtDesc(Long channelId);
}
