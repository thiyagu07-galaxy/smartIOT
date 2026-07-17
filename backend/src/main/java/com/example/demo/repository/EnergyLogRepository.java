package com.example.demo.repository;

import com.example.demo.entity.EnergyLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EnergyLogRepository extends JpaRepository<EnergyLog, Long> {
    List<EnergyLog> findByDeviceIdOrderByTimestampDesc(Long deviceId);
    List<EnergyLog> findByDeviceIdAndTimestampAfterOrderByTimestampAsc(Long deviceId, LocalDateTime timestamp);
    
    @Query("SELECT el FROM EnergyLog el WHERE el.device.user.id = :userId AND el.timestamp >= :since ORDER BY el.timestamp ASC")
    List<EnergyLog> findByUserLogsSince(@Param("userId") Long userId, @Param("since") LocalDateTime since);

    @Query("SELECT el FROM EnergyLog el ORDER BY el.timestamp DESC")
    List<EnergyLog> findRecentLogs(Pageable pageable);

    @Query("SELECT SUM(el.energy) FROM EnergyLog el WHERE el.timestamp >= :since")
    Double getTotalEnergySince(@Param("since") LocalDateTime since);

    @Query("SELECT SUM(el.energy) FROM EnergyLog el WHERE el.device.user.id = :userId AND el.timestamp >= :since")
    Double getUserTotalEnergySince(@Param("userId") Long userId, @Param("since") LocalDateTime since);

    void deleteByDeviceId(Long deviceId);
}

