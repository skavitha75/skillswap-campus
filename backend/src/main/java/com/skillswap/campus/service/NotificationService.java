package com.skillswap.campus.service;

import com.skillswap.campus.dto.notification.NotificationDto;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.NotificationType;

import java.util.List;

public interface NotificationService {
    List<NotificationDto> getUserNotifications(Long userId);
    void sendNotification(User recipient, String title, String message, NotificationType type, Long referenceId);
    void markAsRead(Long userId, Long notificationId);
    void markAllAsRead(Long userId);
    long getUnreadCount(Long userId);
}
