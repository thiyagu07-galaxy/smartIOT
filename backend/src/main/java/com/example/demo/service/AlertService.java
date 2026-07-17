package com.example.demo.service;

import com.example.demo.entity.Alert;
import com.example.demo.entity.Device;
import com.example.demo.entity.Notification;
import com.example.demo.repository.AlertRepository;
import com.example.demo.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final NotificationRepository notificationRepository;

    public AlertService(AlertRepository alertRepository, NotificationRepository notificationRepository) {
        this.alertRepository = alertRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<Alert> getAlerts(Long userId, boolean isAdmin) {
        if (isAdmin) {
            return alertRepository.findAll();
        } else {
            return alertRepository.findByUserIdOrderByCreatedAtDesc(userId);
        }
    }

    public List<Alert> getAlertsByStatus(String status, Long userId, boolean isAdmin) {
        if (isAdmin) {
            return alertRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            return alertRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status);
        }
    }

    public Alert createAlert(Device device, String type, String message) {
        Alert alert = new Alert();
        alert.setDevice(device);
        alert.setAlertType(type);
        alert.setMessage(message);
        alert.setStatus("Active");
        alert.setCreatedAt(LocalDateTime.now());

        Alert savedAlert = alertRepository.save(alert);

        // Also create a Notification for the user
        Notification notification = new Notification();
        notification.setUser(device.getUser());
        notification.setTitle("Alert raised: " + type);
        notification.setMessage(message + " on device: " + device.getDeviceName());
        notification.setStatus("Unread");
        notification.setAlert(savedAlert);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);

        // Simulate Email / SMS notification logs
        System.out.println("[SIMULATED EMAIL SENT] To: " + device.getUser().getEmail() + " - Subject: Alert raised: " + type + " - Message: " + message + " on device: " + device.getDeviceName());
        System.out.println("[SIMULATED SMS SENT] To: " + device.getUser().getPhone() + " - Warning: " + type + " has been raised on device: " + device.getDeviceName());

        return savedAlert;
    }

    public Alert resolveAlert(Long alertId, Long userId, boolean isAdmin) {
        if (isAdmin) {
            throw new RuntimeException("Unauthorized: Admin cannot perform resolution operations. Only users can resolve safety alerts.");
        }

        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));

        if (!alert.getDevice().getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You do not own this device's alert");
        }

        alert.setStatus("Resolved");
        Alert savedAlert = alertRepository.save(alert);

        // Send confirmation notification to the user
        Notification notification = new Notification();
        notification.setUser(alert.getDevice().getUser());
        notification.setTitle("Alert Resolved: " + alert.getAlertType());
        notification.setMessage("You have marked the safety alert for device " + alert.getDevice().getDeviceName() + " as resolved. Email & SMS confirmation sent.");
        notification.setStatus("Unread");
        notification.setAlert(savedAlert);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);

        // Simulate Email / SMS notification logs
        System.out.println("[SIMULATED EMAIL SENT] To: " + alert.getDevice().getUser().getEmail() + " - Alert: " + alert.getAlertType() + " resolved.");
        System.out.println("[SIMULATED SMS SENT] To: " + alert.getDevice().getUser().getPhone() + " - Alert resolved for device " + alert.getDevice().getDeviceName());

        return savedAlert;
    }

    public void checkAndTriggerThresholds(Device device, double voltage, double power, double energy, double temperature) {
        if (power > 1000) {
            createAlert(device, "High Power Alert", "Power consumption reached " + String.format("%.1f", power) + " W (Threshold: 1000 W)");
        }
        if (voltage > 250) {
            createAlert(device, "High Voltage Alert", "Voltage reading spiked to " + String.format("%.1f", voltage) + " V (Threshold: 250 V)");
        }
        if (temperature > 45) {
            createAlert(device, "Over Heating", "Temperature reached " + String.format("%.1f", temperature) + " \u00B0C (Threshold: 45 \u00B0C)");
        }
        if (energy > 50) { // Limit is 50 kWh
            createAlert(device, "High Consumption Alert", "Total energy consumed reached " + String.format("%.1f", energy) + " kWh (Threshold: 50.0 kWh)");
        }
    }

    public Notification sendReminderNotification(Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));

        if (!"Active".equals(alert.getStatus())) {
            throw new RuntimeException("Alert is already resolved. No reminder needed.");
        }

        Notification notification = new Notification();
        notification.setUser(alert.getDevice().getUser());
        notification.setTitle("⚠️ Admin Reminder: Unresolved Alert – " + alert.getAlertType());
        notification.setMessage("The system administrator has sent you a reminder to resolve the alert: \""
                + alert.getMessage() + "\" on device: " + alert.getDevice().getDeviceName()
                + ". Please take action immediately to avoid service disruption.");
        notification.setStatus("Unread");
        notification.setAlert(alert);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);

        // Simulate Email / SMS notification logs for reminders too
        System.out.println("[SIMULATED EMAIL SENT] To: " + alert.getDevice().getUser().getEmail() + " - Subject: ⚠️ Admin Reminder: Unresolved Alert – " + alert.getAlertType() + " - Message: Admin reminder to resolve active alert.");
        System.out.println("[SIMULATED SMS SENT] To: " + alert.getDevice().getUser().getPhone() + " - Warning: Admin reminder to resolve active alert " + alert.getAlertType() + " on device: " + alert.getDevice().getDeviceName());

        return notification;
    }
}
