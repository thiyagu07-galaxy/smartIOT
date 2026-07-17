package com.example.demo.repository;

import com.example.demo.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByDeviceIdOrderByGeneratedDateDesc(Long deviceId);

    @Query("SELECT r FROM Report r WHERE r.device.user.id = :userId ORDER BY r.generatedDate DESC")
    List<Report> findByUserIdOrderByGeneratedDateDesc(@Param("userId") Long userId);

    List<Report> findByGeneratedDate(LocalDate date);

    @Query("SELECT r FROM Report r WHERE r.device.user.id = :userId AND r.generatedDate = :date")
    List<Report> findByUserIdAndGeneratedDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    void deleteByDeviceId(Long deviceId);
}

