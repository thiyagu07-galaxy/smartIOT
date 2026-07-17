package com.example.demo.controller;

import com.example.demo.entity.EnergyLog;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import com.example.demo.service.EnergyService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/energy")
public class EnergyController {

    private final EnergyService energyService;

    public EnergyController(EnergyService energyService) {
        this.energyService = energyService;
    }

    @GetMapping("/live")
    public ResponseEntity<ApiResponse<List<EnergyLog>>> getLiveLogs(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<EnergyLog> logs = energyService.getLiveLogs(principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Live energy data loaded", logs));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<EnergyLog>>> getHistory(
            @RequestParam(value = "deviceId", required = false) Long deviceId,
            @RequestParam(value = "hours", defaultValue = "24") int hours,
            @AuthenticationPrincipal UserPrincipal principal) {
        
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<EnergyLog> history;
        if (deviceId != null) {
            // Verify ownership or admin
            history = energyService.getDeviceHistory(deviceId, hours);
        } else {
            if (isAdmin) {
                history = energyService.getLiveLogs(null, true);
            } else {
                history = energyService.getUserHistory(principal.getId(), hours);
            }
        }
        return ResponseEntity.ok(ApiResponse.success("Energy history loaded", history));
    }

    @GetMapping("/today")
    public ResponseEntity<ApiResponse<Double>> getTodayEnergy(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Double energy = energyService.getTodayEnergy(principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Today's energy load fetched", energy));
    }

    @GetMapping("/month")
    public ResponseEntity<ApiResponse<Double>> getMonthEnergy(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Double energy = energyService.getMonthEnergy(principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Current month energy load fetched", energy));
    }
}
