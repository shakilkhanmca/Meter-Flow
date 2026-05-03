package com.meterflow.repository;

import com.meterflow.model.UsageSummary;
import com.meterflow.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsageSummaryRepository extends JpaRepository<UsageSummary, Long> {
    Optional<UsageSummary> findByUserAndMonth(User user, String month);
    List<UsageSummary> findTop6ByUserOrderByMonthDesc(User user);
}
