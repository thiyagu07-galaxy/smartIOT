package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "energy_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EnergyLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    private Double voltage;

    private Double current;

    private Double power;

    private Double energy;

    private Double temperature;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();
}
