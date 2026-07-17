package com.example.demo.controller;

import com.example.demo.dto.DeviceDto;
import com.example.demo.entity.Device;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import com.example.demo.service.DeviceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/device")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Device>> addDevice(
            @Valid @RequestBody DeviceDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device device = deviceService.addDevice(dto, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Device added successfully", device));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Device>>> getDevices(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = isAdmin(principal);
        List<Device> devices = isAdmin
                ? deviceService.getAllDevices()
                : deviceService.getDevicesByUserId(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Devices fetched successfully", devices));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Device>> getDeviceById(
            @PathVariable("id") Long deviceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device device = deviceService.getDeviceById(deviceId, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Device fetched successfully", device));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<ApiResponse<Device>> updateDevice(
            @PathVariable("id") Long deviceId,
            @Valid @RequestBody DeviceDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device updated = deviceService.updateDevice(deviceId, dto, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Device updated successfully", updated));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDevice(
            @PathVariable("id") Long deviceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        deviceService.deleteDevice(deviceId, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Device deleted successfully", null));
    }

    @PostMapping("/{id}/start")
    public ResponseEntity<ApiResponse<Device>> startMonitoring(
            @PathVariable("id") Long deviceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device device = deviceService.startMonitoring(deviceId, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Monitoring started", device));
    }

    @PostMapping("/{id}/stop")
    public ResponseEntity<ApiResponse<Device>> stopMonitoring(
            @PathVariable("id") Long deviceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device device = deviceService.stopMonitoring(deviceId, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Monitoring stopped", device));
    }

    @PostMapping("/{id}/reset")
    public ResponseEntity<ApiResponse<Device>> resetDevice(
            @PathVariable("id") Long deviceId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Device device = deviceService.resetDevice(deviceId, principal.getId(), isAdmin(principal));
        return ResponseEntity.ok(ApiResponse.success("Device reset successfully", device));
    }

    private boolean isAdmin(UserPrincipal principal) {
        return principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
