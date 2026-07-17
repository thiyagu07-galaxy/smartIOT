package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    @Column(name = "daily_usage")
    private Double dailyUsage = 0.0;

    @Column(name = "weekly_usage")
    private Double weeklyUsage = 0.0;

    @Column(name = "monthly_usage")
    private Double monthlyUsage = 0.0;

    @Column(name = "generated_date", nullable = false)
    private LocalDate generatedDate = LocalDate.now();
}
