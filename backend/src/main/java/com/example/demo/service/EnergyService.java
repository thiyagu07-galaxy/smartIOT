package com.example.demo.service;

import com.example.demo.entity.EnergyLog;
import com.example.demo.repository.EnergyLogRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class EnergyService {

    private final EnergyLogRepository energyLogRepository;

    public EnergyService(EnergyLogRepository energyLogRepository) {
        this.energyLogRepository = energyLogRepository;
    }

    public List<EnergyLog> getLiveLogs(Long userId, boolean isAdmin) {
        Pageable limit = PageRequest.of(0, 30);
        if (isAdmin) {
            return energyLogRepository.findRecentLogs(limit);
        } else {
            // For a user, we can fetch their logs since recent time or use custom query
            return energyLogRepository.findByUserLogsSince(userId, LocalDateTime.now().minusHours(2));
        }
    }

    public List<EnergyLog> getDeviceHistory(Long deviceId, int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return energyLogRepository.findByDeviceIdAndTimestampAfterOrderByTimestampAsc(deviceId, since);
    }

    public List<EnergyLog> getUserHistory(Long userId, int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return energyLogRepository.findByUserLogsSince(userId, since);
    }

    public Double getTodayEnergy(Long userId, boolean isAdmin) {
        LocalDateTime startOfToday = LocalDateTime.of(LocalDate.now(), LocalTime.MIDNIGHT);
        Double sum;
        if (isAdmin) {
            sum = energyLogRepository.getTotalEnergySince(startOfToday);
        } else {
            sum = energyLogRepository.getUserTotalEnergySince(userId, startOfToday);
        }
        return sum != null ? sum : 0.0;
    }

    public Double getMonthEnergy(Long userId, boolean isAdmin) {
        LocalDateTime startOfMonth = LocalDateTime.of(LocalDate.now().withDayOfMonth(1), LocalTime.MIDNIGHT);
        Double sum;
        if (isAdmin) {
            sum = energyLogRepository.getTotalEnergySince(startOfMonth);
        } else {
            sum = energyLogRepository.getUserTotalEnergySince(userId, startOfMonth);
        }
        return sum != null ? sum : 0.0;
    }
}
