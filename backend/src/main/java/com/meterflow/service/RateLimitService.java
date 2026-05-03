package com.meterflow.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RateLimitService {

    // Simple in-memory rate limiting since Redis is not running locally
    private final ConcurrentHashMap<String, RateLimitData> cache = new ConcurrentHashMap<>();

    private static class RateLimitData {
        AtomicInteger count = new AtomicInteger(0);
        long expiresAt;

        RateLimitData(long windowMs) {
            this.expiresAt = System.currentTimeMillis() + windowMs;
        }
    }

    public boolean isAllowed(Long apiConfigId, Long apiKeyId, int maxRequests, int windowMs) {
        String key = "rate_limit:" + apiConfigId + ":" + apiKeyId;
        long now = System.currentTimeMillis();

        cache.compute(key, (k, v) -> {
            if (v == null || now > v.expiresAt) {
                return new RateLimitData(windowMs);
            }
            return v;
        });

        int currentCount = cache.get(key).count.incrementAndGet();
        return currentCount <= maxRequests;
    }
}
