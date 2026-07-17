package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeviceDto {
    @NotBlank(message = "Device name is required")
    private String deviceName;

    @NotBlank(message = "Device type is required")
    private String deviceType;

    @NotBlank(message = "Location is required")
    private String location;

    private Double maxVoltage = 250.0;
    private Double maxCurrent = 10.0;
    private Double maxPower = 1000.0;
    private Double maxTemperature = 45.0;

    private Long userId; // Only used by admin
}
