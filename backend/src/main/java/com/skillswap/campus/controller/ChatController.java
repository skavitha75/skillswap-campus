package com.skillswap.campus.controller;

import com.skillswap.campus.dto.chat.ChatChannelDto;
import com.skillswap.campus.dto.chat.ChatMessageDto;
import com.skillswap.campus.dto.chat.SendMessageRequest;
import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/channels")
    public ResponseEntity<ApiResponse<List<ChatChannelDto>>> getMyChannels(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getMyChannels(userPrincipal.getId())));
    }

    @PostMapping("/channels/project/{projectId}")
    public ResponseEntity<ApiResponse<ChatChannelDto>> getOrCreateProjectChannel(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId) {
        ChatChannelDto channel = chatService.getOrCreateProjectChannel(userPrincipal.getId(), projectId);
        return ResponseEntity.ok(ApiResponse.success(channel));
    }

    @PostMapping("/channels/direct/{recipientId}")
    public ResponseEntity<ApiResponse<ChatChannelDto>> getOrCreateDirectChannel(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long recipientId) {
        ChatChannelDto channel = chatService.getOrCreateDirectChannel(userPrincipal.getId(), recipientId);
        return ResponseEntity.ok(ApiResponse.success(channel));
    }

    @GetMapping("/channels/{channelId}/messages")
    public ResponseEntity<ApiResponse<List<ChatMessageDto>>> getChannelMessages(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long channelId) {
        List<ChatMessageDto> messages = chatService.getChannelMessages(userPrincipal.getId(), channelId);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping("/channels/{channelId}/messages")
    public ResponseEntity<ApiResponse<ChatMessageDto>> sendMessage(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long channelId,
            @Valid @RequestBody SendMessageRequest request) {
        ChatMessageDto message = chatService.sendMessage(userPrincipal.getId(), channelId, request);
        return new ResponseEntity<>(ApiResponse.success("Message sent", message), HttpStatus.CREATED);
    }
}
