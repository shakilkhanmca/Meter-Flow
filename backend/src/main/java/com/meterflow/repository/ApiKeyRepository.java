package com.meterflow.repository;

import com.meterflow.model.ApiKey;
import com.meterflow.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {
    List<ApiKey> findByUserAndActiveTrue(User user);
    List<ApiKey> findByUser(User user);
}
