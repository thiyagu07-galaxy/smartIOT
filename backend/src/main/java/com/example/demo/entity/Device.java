package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "devices")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Device {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_name", nullable = false)
    private String deviceName;

    @Column(name = "device_type", nullable = false)
    private String deviceType;

    private String location;

    // Statuses: Stopped, Running, Offline, Maintenance, Auto Disabled
    private String status = "Stopped";

    @Column(name = "monitoring_active")
    private Boolean monitoringActive = false;

    @Column(name = "current_voltage")
    private Double currentVoltage = 0.0;

    @Column(name = "current_current")
    private Double currentCurrent = 0.0;

    private Double power = 0.0;
    private Double energy = 0.0;

    // Per-device thresholds
    @Column(name = "max_voltage")
    private Double maxVoltage = 250.0;

    @Column(name = "max_current")
    private Double maxCurrent = 10.0;

    @Column(name = "max_power")
    private Double maxPower = 1000.0;

    @Column(name = "max_temperature")
    private Double maxTemperature = 45.0;

    @Column(name = "health_score")
    private Integer healthScore = 100;

    @Column(name = "failure_prediction_days")
    private Integer failurePredictionDays = 30;

    @Column(name = "failure_confidence")
    private Double failureConfidence = 90.0;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
