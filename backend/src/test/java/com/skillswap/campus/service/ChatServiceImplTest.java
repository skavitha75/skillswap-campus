package com.skillswap.campus.service;

import com.skillswap.campus.dto.chat.ChatMessageDto;
import com.skillswap.campus.dto.chat.SendMessageRequest;
import com.skillswap.campus.entity.ChatChannel;
import com.skillswap.campus.entity.ChatMessage;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ChannelType;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.repository.ChatChannelRepository;
import com.skillswap.campus.repository.ChatMessageRepository;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.impl.ChatServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChatServiceImplTest {

    @Mock
    private ChatChannelRepository chatChannelRepository;
    @Mock
    private ChatMessageRepository chatMessageRepository;
    @Mock
    private ProjectRepository projectRepository;
    @Mock
    private TeamMemberRepository teamMemberRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ChatServiceImpl chatService;

    @Test
    void sendMessage_allowsChannelParticipant() {
        User alice = User.builder().id(1L).fullName("Alice").build();
        ChatChannel channel = ChatChannel.builder()
                .id(7L)
                .name("#team-chat")
                .type(ChannelType.PROJECT)
                .participants(Set.of(alice))
                .build();

        when(chatChannelRepository.findById(7L)).thenReturn(Optional.of(channel));
        when(userRepository.findById(1L)).thenReturn(Optional.of(alice));
        when(chatMessageRepository.save(any(ChatMessage.class))).thenAnswer(inv -> {
            ChatMessage m = inv.getArgument(0);
            m.setId(101L);
            return m;
        });

        ChatMessageDto sent = chatService.sendMessage(1L, 7L, SendMessageRequest.builder().content("Hello team!").build());
        assertEquals(101L, sent.getId());
        assertEquals("Hello team!", sent.getContent());
    }

    @Test
    void sendMessage_forbidsNonParticipant() {
        User alice = User.builder().id(1L).fullName("Alice").build();
        ChatChannel channel = ChatChannel.builder()
                .id(7L)
                .name("#team-chat")
                .type(ChannelType.PROJECT)
                .participants(Set.of(alice))
                .build();

        when(chatChannelRepository.findById(7L)).thenReturn(Optional.of(channel));

        assertThrows(ForbiddenException.class,
                () -> chatService.sendMessage(2L, 7L, SendMessageRequest.builder().content("Intruding").build()));
        verify(chatMessageRepository, never()).save(any());
    }
}
