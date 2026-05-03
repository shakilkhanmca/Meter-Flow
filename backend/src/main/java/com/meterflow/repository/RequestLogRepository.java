package com.meterflow.repository;

import com.meterflow.model.RequestLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface RequestLogRepository extends JpaRepository<RequestLog, Long> {
    Page<RequestLog> findByUserId(Long userId, Pageable pageable);
    Page<RequestLog> findByUserIdAndApiConfigId(Long userId, Long apiConfigId, Pageable pageable);
    
    long countByUserId(Long userId);
    long countByUserIdAndApiConfigId(Long userId, Long apiConfigId);
    
    long countByUserIdAndResponseStatusGreaterThanEqual(Long userId, int status);
    
    long countByUserIdAndTimestampBetween(Long userId, LocalDateTime start, LocalDateTime end);
}
