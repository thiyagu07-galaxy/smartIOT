package com.example.demo.controller;

import com.example.demo.entity.Alert;
import com.example.demo.entity.Notification;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import com.example.demo.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Alert>>> getAlerts(
            @RequestParam(value = "status", required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<Alert> alerts;
        if (status != null) {
            alerts = alertService.getAlertsByStatus(status, principal.getId(), isAdmin);
        } else {
            alerts = alertService.getAlerts(principal.getId(), isAdmin);
        }
        return ResponseEntity.ok(ApiResponse.success("Alerts fetched successfully", alerts));
    }

    @PutMapping("/resolve/{id}")
    public ResponseEntity<ApiResponse<Alert>> resolveAlert(
            @PathVariable("id") Long alertId,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Alert resolved = alertService.resolveAlert(alertId, principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Alert resolved successfully", resolved));
    }

    @PostMapping("/notify/{id}")
    public ResponseEntity<ApiResponse<Notification>> sendNotification(
            @PathVariable("id") Long alertId,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            throw new RuntimeException("Only administrators can send reminder notifications.");
        }
        Notification notification = alertService.sendReminderNotification(alertId);
        return ResponseEntity.ok(ApiResponse.success("Reminder notification sent to user successfully", notification));
    }
}
