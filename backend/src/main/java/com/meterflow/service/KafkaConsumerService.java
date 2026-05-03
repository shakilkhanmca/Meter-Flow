package com.meterflow.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Kafka is currently DISABLED in application.yml.
 * Request logs are saved directly to MySQL asynchronously via GatewayController.
 *
 * To re-enable Kafka:
 * 1. Start Kafka on localhost:9092
 * 2. Remove the autoconfigure.exclude entry from application.yml
 * 3. Uncomment the @KafkaListener in this class
 */
@Service
public class KafkaConsumerService {
    private static final Logger logger = LoggerFactory.getLogger(KafkaConsumerService.class);

    // @KafkaListener(topics = "request-logs", groupId = "meterflow-group")
    // public void consumeRequestLog(String message) { ... }
}
