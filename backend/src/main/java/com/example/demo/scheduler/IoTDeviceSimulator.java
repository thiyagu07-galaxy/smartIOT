package com.example.demo.scheduler;

import com.example.demo.entity.Device;
import com.example.demo.entity.EnergyLog;
import com.example.demo.entity.Report;
import com.example.demo.repository.DeviceRepository;
import com.example.demo.repository.EnergyLogRepository;
import com.example.demo.repository.ReportRepository;
import com.example.demo.service.AlertService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
public class IoTDeviceSimulator {

    private final DeviceRepository deviceRepository;
    private final EnergyLogRepository energyLogRepository;
    private final ReportRepository reportRepository;
    private final AlertService alertService;
    private final Random random = new Random();

    public IoTDeviceSimulator(DeviceRepository deviceRepository, EnergyLogRepository energyLogRepository,
                              ReportRepository reportRepository, AlertService alertService) {
        this.deviceRepository = deviceRepository;
        this.energyLogRepository = energyLogRepository;
        this.reportRepository = reportRepository;
        this.alertService = alertService;
    }

    @Scheduled(fixedDelay = 3000)
    public void simulateSensorReadings() {
        // Only simulate devices that have monitoring explicitly started
        List<Device> activeDevices = deviceRepository.findByMonitoringActiveTrue();
        if (activeDevices.isEmpty()) return;

        for (Device device : activeDevices) {
            double voltage, current, power, energyIncrement, temperature;

            String type = device.getDeviceType().toLowerCase();
            switch (type) {
                case "ac":
                    voltage = 220 + random.nextDouble() * 15;
                    current = 3.5 + random.nextDouble() * 2.5;
                    temperature = 20 + random.nextDouble() * 8;
                    break;
                case "fan":
                    voltage = 225 + random.nextDouble() * 8;
                    current = 0.4 + random.nextDouble() * 0.4;
                    temperature = 28 + random.nextDouble() * 6;
                    break;
                case "motor":
                    voltage = 215 + random.nextDouble() * 20;
                    current = 3.0 + random.nextDouble() * 3.0;
                    temperature = 35 + random.nextDouble() * 20;
                    break;
                case "light":
                    voltage = 228 + random.nextDouble() * 4;
                    current = 0.05 + random.nextDouble() * 0.1;
                    temperature = 22 + random.nextDouble() * 4;
                    break;
                case "generator":
                    voltage = 230 + random.nextDouble() * 20;
                    current = 6.0 + random.nextDouble() * 6.0;
                    temperature = 42 + random.nextDouble() * 15;
                    break;
                case "pump":
                    voltage = 218 + random.nextDouble() * 12;
                    current = 1.8 + random.nextDouble() * 1.5;
                    temperature = 28 + random.nextDouble() * 10;
                    break;
                case "solar panel":
                    voltage = 30 + random.nextDouble() * 15;
                    current = 2.0 + random.nextDouble() * 5.0;
                    temperature = 25 + random.nextDouble() * 15;
                    break;
                default:
                    voltage = 220 + random.nextDouble() * 10;
                    current = 1.0 + random.nextDouble() * 2.0;
                    temperature = 25 + random.nextDouble() * 5;
                    break;
            }

            power = voltage * current;
            energyIncrement = (power / 1000.0) * (3.0 / 3600.0);

            // Check per-device thresholds — auto-disable if breached
            double maxV = (device.getUser() != null && device.getUser().getMaxVoltage() != null) ? device.getUser().getMaxVoltage() : 250.0;
            double maxP = (device.getUser() != null && device.getUser().getMaxPower() != null) ? device.getUser().getMaxPower() : 1000.0;
            double maxT = (device.getUser() != null && device.getUser().getMaxTemp() != null) ? device.getUser().getMaxTemp() : 45.0;
            double maxC = device.getMaxCurrent() != null ? device.getMaxCurrent() : 10.0;

            boolean thresholdBreached = false;
            if (power > maxP) {
                alertService.createAlert(device, "High Power Alert",
                        "Power reached " + String.format("%.1f", power) + " W (limit: " + maxP + " W). Device auto-disabled.");
                thresholdBreached = true;
            }
            if (voltage > maxV) {
                alertService.createAlert(device, "High Voltage Alert",
                        "Voltage spiked to " + String.format("%.1f", voltage) + " V (limit: " + maxV + " V). Device auto-disabled.");
                thresholdBreached = true;
            }
            if (temperature > maxT) {
                alertService.createAlert(device, "Over Temperature",
                        "Temperature reached " + String.format("%.1f", temperature) + " °C (limit: " + maxT + " °C). Device auto-disabled.");
                thresholdBreached = true;
            }
            if (current > maxC) {
                alertService.createAlert(device, "High Current Alert",
                        "Current draw reached " + String.format("%.2f", current) + " A (limit: " + maxC + " A). Device auto-disabled.");
                thresholdBreached = true;
            }

            if (thresholdBreached) {
                device.setMonitoringActive(false);
                device.setStatus("Auto Disabled");
                device.setCurrentVoltage(voltage);
                device.setCurrentCurrent(current);
                device.setPower(power);
                device.setEnergy(device.getEnergy() + energyIncrement);
                deviceRepository.save(device);
                // Still log the breaching reading
                saveLog(device, voltage, current, power, device.getEnergy(), temperature);
                continue;
            }

            // Update health score
            int health = device.getHealthScore() != null ? device.getHealthScore() : 100;
            boolean degraded = false;
            if (temperature > maxT * 0.9) { health -= 2; degraded = true; }
            if (voltage > maxV * 0.95) { health -= 1; degraded = true; }
            if (power > maxP * 0.9) { health -= 1; degraded = true; }
            if (!degraded && health < 100) health += 1;
            health = Math.max(10, Math.min(100, health));

            device.setHealthScore(health);
            device.setFailurePredictionDays(Math.max(1, health / 3));
            double confidence = 80.0 + (health * 0.18) + (random.nextDouble() * 2.0);
            device.setFailureConfidence(Math.round(Math.min(99.0, confidence) * 10.0) / 10.0);
            device.setCurrentVoltage(voltage);
            device.setCurrentCurrent(current);
            device.setPower(power);
            device.setEnergy(device.getEnergy() + energyIncrement);
            device.setStatus("Running");
            deviceRepository.save(device);

            saveLog(device, voltage, current, power, device.getEnergy(), temperature);
            updateReport(device, energyIncrement);
        }
    }

    private void saveLog(Device device, double voltage, double current, double power, double energy, double temperature) {
        EnergyLog log = new EnergyLog();
        log.setDevice(device);
        log.setVoltage(voltage);
        log.setCurrent(current);
        log.setPower(power);
        log.setEnergy(energy);
        log.setTemperature(temperature);
        log.setTimestamp(LocalDateTime.now());
        energyLogRepository.save(log);
    }

    private void updateReport(Device device, double energyIncrement) {
        LocalDate today = LocalDate.now();
        List<Report> reports = reportRepository.findByDeviceIdOrderByGeneratedDateDesc(device.getId());
        Report activeReport = reports.stream()
                .filter(r -> r.getGeneratedDate().equals(today))
                .findFirst()
                .orElse(null);

        if (activeReport == null) {
            activeReport = new Report();
            activeReport.setDevice(device);
            activeReport.setGeneratedDate(today);
        }

        activeReport.setDailyUsage(activeReport.getDailyUsage() + energyIncrement);
        activeReport.setWeeklyUsage(activeReport.getWeeklyUsage() + energyIncrement);
        activeReport.setMonthlyUsage(activeReport.getMonthlyUsage() + energyIncrement);
        reportRepository.save(activeReport);
    }
}
