package com.example.demo.service;

import com.example.demo.dto.DeviceDto;
import com.example.demo.entity.Device;
import com.example.demo.entity.User;
import com.example.demo.repository.DeviceRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.EnergyLogRepository;
import com.example.demo.repository.AlertRepository;
import com.example.demo.repository.ReportRepository;
import com.example.demo.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final UserRepository userRepository;
    private final EnergyLogRepository energyLogRepository;
    private final AlertRepository alertRepository;
    private final ReportRepository reportRepository;
    private final NotificationRepository notificationRepository;

    public DeviceService(DeviceRepository deviceRepository, UserRepository userRepository,
                         EnergyLogRepository energyLogRepository, AlertRepository alertRepository,
                         ReportRepository reportRepository, NotificationRepository notificationRepository) {
        this.deviceRepository = deviceRepository;
        this.userRepository = userRepository;
        this.energyLogRepository = energyLogRepository;
        this.alertRepository = alertRepository;
        this.reportRepository = reportRepository;
        this.notificationRepository = notificationRepository;
    }

    public Device addDevice(DeviceDto dto, Long defaultUserId) {
        Long targetUserId = (dto.getUserId() != null) ? dto.getUserId() : defaultUserId;
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + targetUserId));

        Device device = new Device();
        device.setDeviceName(dto.getDeviceName());
        device.setDeviceType(dto.getDeviceType());
        device.setLocation(dto.getLocation());
        device.setStatus("Running");
        device.setMonitoringActive(true);
        device.setMaxVoltage(dto.getMaxVoltage() != null ? dto.getMaxVoltage() : 260.0);
        device.setMaxCurrent(dto.getMaxCurrent() != null ? dto.getMaxCurrent() : 15.0);
        device.setMaxPower(dto.getMaxPower() != null ? dto.getMaxPower() : 3000.0);
        device.setMaxTemperature(dto.getMaxTemperature() != null ? dto.getMaxTemperature() : 60.0);
        device.setUser(user);

        return deviceRepository.save(device);
    }

    public Device startMonitoring(Long deviceId, Long userId, boolean isAdmin) {
        Device device = getDeviceById(deviceId, userId, isAdmin);
        device.setMonitoringActive(true);
        device.setStatus("Running");
        return deviceRepository.save(device);
    }

    public Device stopMonitoring(Long deviceId, Long userId, boolean isAdmin) {
        Device device = getDeviceById(deviceId, userId, isAdmin);
        device.setMonitoringActive(false);
        device.setStatus("Stopped");
        device.setCurrentVoltage(0.0);
        device.setCurrentCurrent(0.0);
        device.setPower(0.0);
        return deviceRepository.save(device);
    }

    public Device resetDevice(Long deviceId, Long userId, boolean isAdmin) {
        Device device = getDeviceById(deviceId, userId, isAdmin);
        device.setMonitoringActive(false);
        device.setStatus("Stopped");
        device.setCurrentVoltage(0.0);
        device.setCurrentCurrent(0.0);
        device.setPower(0.0);
        device.setHealthScore(100);
        return deviceRepository.save(device);
    }

    public List<Device> getDevicesByUserId(Long userId) {
        return deviceRepository.findByUserId(userId);
    }

    public List<Device> getAllDevices() {
        return deviceRepository.findAll();
    }

    public Device updateDevice(Long deviceId, DeviceDto dto, Long userId, boolean isAdmin) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new RuntimeException("Device not found"));

        if (!isAdmin && !device.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You do not own this device");
        }

        device.setDeviceName(dto.getDeviceName());
        device.setDeviceType(dto.getDeviceType());
        device.setLocation(dto.getLocation());
        if (dto.getMaxVoltage() != null) device.setMaxVoltage(dto.getMaxVoltage());
        if (dto.getMaxCurrent() != null) device.setMaxCurrent(dto.getMaxCurrent());
        if (dto.getMaxPower() != null) device.setMaxPower(dto.getMaxPower());
        if (dto.getMaxTemperature() != null) device.setMaxTemperature(dto.getMaxTemperature());

        if (isAdmin && dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            device.setUser(user);
        }

        return deviceRepository.save(device);
    }

    @Transactional
    public void deleteDevice(Long deviceId, Long userId, boolean isAdmin) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new RuntimeException("Device not found"));

        if (!isAdmin && !device.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You do not own this device");
        }

        energyLogRepository.deleteByDeviceId(deviceId);
        notificationRepository.deleteByAlertDeviceId(deviceId);
        alertRepository.deleteByDeviceId(deviceId);
        reportRepository.deleteByDeviceId(deviceId);
        deviceRepository.delete(device);
    }

    public Device getDeviceById(Long deviceId, Long userId, boolean isAdmin) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new RuntimeException("Device not found"));

        if (!isAdmin && !device.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You do not own this device");
        }

        return device;
    }
}
