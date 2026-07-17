package com.example.demo.repository;

import com.example.demo.entity.Device;
import com.example.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long> {
    List<Device> findByUser(User user);
    List<Device> findByUserId(Long userId);
    List<Device> findByMonitoringActiveTrue();
    long countByUser(User user);
    long countByStatus(String status);
    long countByUserIdAndStatus(Long userId, String status);
}
