package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.repository.AlertRepository;
import com.example.demo.repository.DeviceRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.service.DeviceService;
import com.example.demo.service.EnergyService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRepository userRepository;
    private final DeviceRepository deviceRepository;
    private final AlertRepository alertRepository;
    private final EnergyService energyService;
    private final DeviceService deviceService;
    private final NotificationRepository notificationRepository;

    public UserController(UserRepository userRepository, DeviceRepository deviceRepository,
                          AlertRepository alertRepository, EnergyService energyService,
                          DeviceService deviceService, NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.deviceRepository = deviceRepository;
        this.alertRepository = alertRepository;
        this.energyService = energyService;
        this.deviceService = deviceService;
        this.notificationRepository = notificationRepository;
    }

    @GetMapping("/user/profile")
    public ResponseEntity<ApiResponse<User>> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", user));
    }

    @PutMapping("/user/update")
    public ResponseEntity<ApiResponse<User>> updateProfile(
            @RequestBody User updateInfo,
            @AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setName(updateInfo.getName());
        user.setPhone(updateInfo.getPhone());
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", saved));
    }

    @PutMapping("/user/settings")
    public ResponseEntity<ApiResponse<User>> updateSettings(
            @RequestBody Map<String, Double> settings,
            @AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (settings.containsKey("maxPower")) user.setMaxPower(settings.get("maxPower"));
        if (settings.containsKey("maxTemp")) user.setMaxTemp(settings.get("maxTemp"));
        if (settings.containsKey("maxVoltage")) user.setMaxVoltage(settings.get("maxVoltage"));
        if (settings.containsKey("tariff")) user.setTariff(settings.get("tariff"));
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", saved));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers(@AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Users list loaded", users));
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable("id") Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        notificationRepository.deleteByUserId(id);
        List<com.example.demo.entity.Device> devices = deviceRepository.findByUserId(id);
        for (com.example.demo.entity.Device dev : devices) {
            deviceService.deleteDevice(dev.getId(), id, true);
        }
        userRepository.delete(user);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }

    @GetMapping("/users/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminStats(
            @AuthenticationPrincipal UserPrincipal principal) {
        requireAdmin(principal);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalDevices", deviceRepository.count());
        long running = deviceRepository.countByStatus("Running");
        long stopped = deviceRepository.countByStatus("Stopped");
        long autoDisabled = deviceRepository.countByStatus("Auto Disabled");
        stats.put("runningDevices", running);
        stats.put("stoppedDevices", stopped);
        stats.put("autoDisabledDevices", autoDisabled);
        stats.put("onlineDevices", running);
        stats.put("offlineDevices", stopped + autoDisabled);
        stats.put("activeAlerts", alertRepository.countByStatus("Active"));
        stats.put("todayEnergy", energyService.getTodayEnergy(null, true));
        stats.put("monthlyEnergy", energyService.getMonthEnergy(null, true));
        return ResponseEntity.ok(ApiResponse.success("Admin stats loaded", stats));
    }

    @GetMapping("/user/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUserStats(
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal.getId();
        List<com.example.demo.entity.Device> userDevices = deviceRepository.findByUserId(userId);
        long running = userDevices.stream().filter(d -> "Running".equalsIgnoreCase(d.getStatus())).count();
        long stopped = userDevices.stream().filter(d -> "Stopped".equalsIgnoreCase(d.getStatus())).count();
        long autoDisabled = userDevices.stream().filter(d -> "Auto Disabled".equalsIgnoreCase(d.getStatus())).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDevices", userDevices.size());
        stats.put("runningDevices", running);
        stats.put("stoppedDevices", stopped);
        stats.put("autoDisabledDevices", autoDisabled);
        stats.put("onlineDevices", running);
        stats.put("offlineDevices", stopped + autoDisabled);
        stats.put("activeAlerts", alertRepository.countByUserIdAndStatus(userId, "Active"));
        stats.put("todayEnergy", energyService.getTodayEnergy(userId, false));
        stats.put("monthlyEnergy", energyService.getMonthEnergy(userId, false));
        return ResponseEntity.ok(ApiResponse.success("User stats loaded", stats));
    }

    private void requireAdmin(UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) throw new RuntimeException("Unauthorized: Admin privilege required");
    }
}
