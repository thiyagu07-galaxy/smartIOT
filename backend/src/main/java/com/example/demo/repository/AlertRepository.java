package com.example.demo.repository;

import com.example.demo.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByDeviceIdOrderByCreatedAtDesc(Long deviceId);
    
    @Query("SELECT a FROM Alert a WHERE a.device.user.id = :userId ORDER BY a.createdAt DESC")
    List<Alert> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    List<Alert> findByStatusOrderByCreatedAtDesc(String status);

    @Query("SELECT a FROM Alert a WHERE a.device.user.id = :userId AND a.status = :status ORDER BY a.createdAt DESC")
    List<Alert> findByUserIdAndStatusOrderByCreatedAtDesc(@Param("userId") Long userId, @Param("status") String status);

    long countByStatus(String status);

    @Query("SELECT COUNT(a) FROM Alert a WHERE a.device.user.id = :userId AND a.status = :status")
    long countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    void deleteByDeviceId(Long deviceId);
}

