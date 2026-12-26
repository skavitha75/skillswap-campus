package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.chat.ChatChannelDto;
import com.skillswap.campus.dto.chat.ChatMessageDto;
import com.skillswap.campus.dto.chat.SendMessageRequest;
import com.skillswap.campus.entity.ChatChannel;
import com.skillswap.campus.entity.ChatMessage;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.TeamMember;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.ChannelType;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ChatChannelRepository;
import com.skillswap.campus.repository.ChatMessageRepository;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatChannelRepository chatChannelRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ChatChannelDto> getMyChannels(Long userId) {
        return chatChannelRepository.findByParticipantId(userId).stream()
                .map(this::mapChannelToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ChatChannelDto getOrCreateProjectChannel(Long userId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        if (!isProjectTeamMember(project, userId)) {
            throw new ForbiddenException("Only project team members can access this project chat channel");
        }

        return mapChannelToDto(syncAndSaveProjectChannel(project));
    }

    @Override
    @Transactional
    public void syncProjectChannel(Project project) {
        syncAndSaveProjectChannel(project);
    }

    private ChatChannel syncAndSaveProjectChannel(Project project) {
        ChatChannel channel = chatChannelRepository.findByProjectIdAndType(project.getId(), ChannelType.PROJECT)
                .orElseGet(() -> {
                    String slug = "#" + project.getTitle().toLowerCase()
                            .replaceAll("[^a-z0-9]+", "-")
                            .replaceAll("^-|-$", "");
                    if (slug.length() > 60) {
                        slug = slug.substring(0, 60);
                    }
                    return ChatChannel.builder()
                            .name(slug)
                            .type(ChannelType.PROJECT)
                            .project(project)
                            .participants(new HashSet<>())
                            .build();
                });

        // Keep channel participants synced with current project team members
        Set<User> participants = channel.getParticipants();
        participants.add(project.getCreator());
        if (project.getTeam() != null) {
            for (TeamMember member : project.getTeam().getMembers()) {
                participants.add(member.getUser());
            }
        }
        return chatChannelRepository.save(channel);
    }

    @Override
    @Transactional
    public ChatChannelDto getOrCreateDirectChannel(Long userId, Long recipientId) {
        if (userId.equals(recipientId)) {
            throw new BadRequestException("Cannot create a direct chat channel with yourself");
        }

        User sender = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        User recipient = userRepository.findById(recipientId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", recipientId));

        Optional<ChatChannel> existing = chatChannelRepository.findDirectChannelBetween(
                ChannelType.DIRECT, userId, recipientId
        );
        if (existing.isPresent()) {
            return mapChannelToDto(existing.get());
        }

        Set<User> participants = new HashSet<>();
        participants.add(sender);
        participants.add(recipient);

        ChatChannel channel = ChatChannel.builder()
                .name(sender.getFullName() + " & " + recipient.getFullName())
                .type(ChannelType.DIRECT)
                .participants(participants)
                .build();

        return mapChannelToDto(chatChannelRepository.save(channel));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessageDto> getChannelMessages(Long userId, Long channelId) {
        ChatChannel channel = getChannelWithAccessCheck(userId, channelId);
        return chatMessageRepository.findByChannelIdOrderByCreatedAtAsc(channel.getId()).stream()
                .map(this::mapMessageToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ChatMessageDto sendMessage(Long userId, Long channelId, SendMessageRequest request) {
        ChatChannel channel = getChannelWithAccessCheck(userId, channelId);
        User sender = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        ChatMessage message = ChatMessage.builder()
                .channel(channel)
                .sender(sender)
                .content(request.getContent().trim())
                .build();

        return mapMessageToDto(chatMessageRepository.save(message));
    }

    private ChatChannel getChannelWithAccessCheck(Long userId, Long channelId) {
        ChatChannel channel = chatChannelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("ChatChannel", "id", channelId));

        boolean isParticipant = channel.getParticipants().stream()
                .anyMatch(p -> p.getId().equals(userId));
        if (!isParticipant) {
            throw new ForbiddenException("You do not have access to this chat channel");
        }
        return channel;
    }

    private boolean isProjectTeamMember(Project project, Long userId) {
        boolean isCreator = project.getCreator().getId().equals(userId);
        boolean isMember = project.getTeam() != null &&
                teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), userId);
        return isCreator || isMember;
    }

    private ChatChannelDto mapChannelToDto(ChatChannel channel) {
        Optional<ChatMessage> last = chatMessageRepository.findTopByChannelIdOrderByCreatedAtDesc(channel.getId());
        return ChatChannelDto.builder()
                .id(channel.getId())
                .name(channel.getName())
                .type(channel.getType())
                .projectId(channel.getProject() != null ? channel.getProject().getId() : null)
                .participantIds(channel.getParticipants().stream().map(User::getId).collect(Collectors.toList()))
                .lastMessage(last.map(ChatMessage::getContent).orElse(null))
                .lastMessageTime(last.map(ChatMessage::getCreatedAt).orElse(null))
                .createdAt(channel.getCreatedAt())
                .build();
    }

    private ChatMessageDto mapMessageToDto(ChatMessage message) {
        return ChatMessageDto.builder()
                .id(message.getId())
                .channelId(message.getChannel().getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFullName())
                .senderAvatar(message.getSender().getAvatarUrl())
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .build();
    }
}
