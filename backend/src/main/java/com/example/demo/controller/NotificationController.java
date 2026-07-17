package com.example.demo.controller;

import com.example.demo.entity.Notification;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getNotifications(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Notifications fetched successfully", list));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        long count = notificationRepository.countByUserIdAndStatus(principal.getId(), "Unread");
        return ResponseEntity.ok(ApiResponse.success("Unread notifications count fetched", count));
    }

    @PutMapping("/{id}/read")
    @Transactional
    public ResponseEntity<ApiResponse<Notification>> markAsRead(
            @PathVariable("id") Long notificationId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        if (!notification.getUser().getId().equals(principal.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        notification.setStatus("Read");
        Notification saved = notificationRepository.save(notification);
        return ResponseEntity.ok(ApiResponse.success("Notification marked as read", saved));
    }

    @PutMapping("/read-all")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Notification> unread = notificationRepository.findByUserIdAndStatusOrderByCreatedAtDesc(principal.getId(), "Unread");
        for (Notification n : unread) {
            n.setStatus("Read");
            notificationRepository.save(n);
        }
        return ResponseEntity.ok(ApiResponse.success("All notifications marked as read", null));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteNotification(
            @PathVariable("id") Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        if (!notification.getUser().getId().equals(principal.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        notificationRepository.delete(notification);
        return ResponseEntity.ok(ApiResponse.success("Notification deleted", null));
    }
}
