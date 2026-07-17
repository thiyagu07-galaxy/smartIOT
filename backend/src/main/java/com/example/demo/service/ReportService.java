package com.example.demo.service;

import com.example.demo.entity.Device;
import com.example.demo.entity.Report;
import com.example.demo.repository.DeviceRepository;
import com.example.demo.repository.ReportRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final DeviceRepository deviceRepository;

    public ReportService(ReportRepository reportRepository, DeviceRepository deviceRepository) {
        this.reportRepository = reportRepository;
        this.deviceRepository = deviceRepository;
    }

    public List<Report> getUserReports(Long userId) {
        return reportRepository.findByUserIdOrderByGeneratedDateDesc(userId);
    }

    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    public List<Report> getReportsByDate(LocalDate date, Long userId, boolean isAdmin) {
        if (isAdmin) {
            return reportRepository.findByGeneratedDate(date);
        } else {
            return reportRepository.findByUserIdAndGeneratedDate(userId, date);
        }
    }

    // Helper method to create reports programmatically for simulating real logs
    public Report generateReportForDevice(Long deviceId, double daily, double weekly, double monthly) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new RuntimeException("Device not found"));

        Report report = new Report();
        report.setDevice(device);
        report.setDailyUsage(daily);
        report.setWeeklyUsage(weekly);
        report.setMonthlyUsage(monthly);
        report.setGeneratedDate(LocalDate.now());

        return reportRepository.save(report);
    }
}
