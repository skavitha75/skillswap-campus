package com.skillswap.campus.dto.chat;

import com.skillswap.campus.entity.enums.ChannelType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatChannelDto {
    private Long id;
    private String name;
    private ChannelType type;
    private Long projectId;
    private List<Long> participantIds;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private LocalDateTime createdAt;
}
