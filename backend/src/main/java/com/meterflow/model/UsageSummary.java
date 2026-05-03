package com.meterflow.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "usage_summaries")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsageSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String month; // e.g., '2026-05'

    @Column(nullable = false)
    private long apiCallCount = 0;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal billedAmount = BigDecimal.ZERO;

    @Column(nullable = false)
    private String plan;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
