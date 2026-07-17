package com.example.demo.controller;

import com.example.demo.entity.Report;
import com.example.demo.response.ApiResponse;
import com.example.demo.security.UserPrincipal;
import com.example.demo.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/report")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/daily")
    public ResponseEntity<ApiResponse<List<Report>>> getDailyReports(
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @AuthenticationPrincipal UserPrincipal principal) {
        
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<Report> reports;
        if (date != null) {
            reports = reportService.getReportsByDate(date, principal.getId(), isAdmin);
        } else {
            if (isAdmin) {
                reports = reportService.getAllReports();
            } else {
                reports = reportService.getUserReports(principal.getId());
            }
        }
        return ResponseEntity.ok(ApiResponse.success("Daily reports fetched", reports));
    }

    @GetMapping("/weekly")
    public ResponseEntity<ApiResponse<List<Report>>> getWeeklyReports(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<Report> reports;
        if (isAdmin) {
            reports = reportService.getAllReports();
        } else {
            reports = reportService.getUserReports(principal.getId());
        }
        return ResponseEntity.ok(ApiResponse.success("Weekly reports fetched", reports));
    }

    @GetMapping("/monthly")
    public ResponseEntity<ApiResponse<List<Report>>> getMonthlyReports(
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<Report> reports;
        if (isAdmin) {
            reports = reportService.getAllReports();
        } else {
            reports = reportService.getUserReports(principal.getId());
        }
        return ResponseEntity.ok(ApiResponse.success("Monthly reports fetched", reports));
    }
}
