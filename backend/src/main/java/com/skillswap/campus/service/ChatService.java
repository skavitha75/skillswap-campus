package com.skillswap.campus.service;

import com.skillswap.campus.dto.chat.ChatChannelDto;
import com.skillswap.campus.dto.chat.ChatMessageDto;
import com.skillswap.campus.dto.chat.SendMessageRequest;
import com.skillswap.campus.entity.Project;

import java.util.List;

public interface ChatService {
    List<ChatChannelDto> getMyChannels(Long userId);
    ChatChannelDto getOrCreateProjectChannel(Long userId, Long projectId);
    ChatChannelDto getOrCreateDirectChannel(Long userId, Long recipientId);
    List<ChatMessageDto> getChannelMessages(Long userId, Long channelId);
    ChatMessageDto sendMessage(Long userId, Long channelId, SendMessageRequest request);
    void syncProjectChannel(Project project);
}
