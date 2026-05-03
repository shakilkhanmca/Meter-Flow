package com.meterflow.repository;

import com.meterflow.model.ApiConfig;
import com.meterflow.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApiConfigRepository extends JpaRepository<ApiConfig, Long> {
    List<ApiConfig> findByUser(User user);
}
