package com.meterflow.controller;

import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.time.LocalDateTime;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/demo")
public class DemoController {

    @GetMapping("/welcome")
    public Map<String, Object> welcome() {
        return Map.of(
            "status", "success",
            "message", "👋 Welcome to MeterFlow! Your API Gateway is working perfectly.",
            "timestamp", LocalDateTime.now().toString(),
            "gateway", "MeterFlow API Gateway v1.0",
            "info", "This response was proxied through your secure gateway with rate limiting and logging."
        );
    }

    @GetMapping("/ping")
    public Map<String, Object> ping() {
        return Map.of(
            "status", "ok",
            "message", "pong 🏓",
            "timestamp", LocalDateTime.now().toString()
        );
    }
}
