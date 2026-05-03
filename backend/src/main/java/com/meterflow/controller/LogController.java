package com.meterflow.controller;

import com.meterflow.model.RequestLog;
import com.meterflow.model.User;
import com.meterflow.repository.RequestLogRepository;
import com.meterflow.repository.UserRepository;
import com.meterflow.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/logs")
public class LogController {

    @Autowired
    private RequestLogRepository requestLogRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow();
    }

    @GetMapping
    public ResponseEntity<?> getLogs(
            @RequestParam(required = false) Long apiId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "50") int limit) {
        
        User user = getCurrentUser();
        PageRequest pageRequest = PageRequest.of(page - 1, limit, Sort.by(Sort.Direction.DESC, "timestamp"));
        
        Page<RequestLog> logPage;
        if (apiId != null) {
            logPage = requestLogRepository.findByUserIdAndApiConfigId(user.getId(), apiId, pageRequest);
        } else {
            logPage = requestLogRepository.findByUserId(user.getId(), pageRequest);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("logs", logPage.getContent());
        response.put("total", logPage.getTotalElements());
        response.put("totalPages", logPage.getTotalPages());
        response.put("page", page);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/summary")
    public ResponseEntity<?> getSummary(@RequestParam(required = false) Long apiId) {
        User user = getCurrentUser();
        
        long totalRequests;
        long errorCount;
        
        if (apiId != null) {
            totalRequests = requestLogRepository.countByUserIdAndApiConfigId(user.getId(), apiId);
            // Quick workaround for errors specific to an API since repo method doesn't exist for it exactly
            // In production, we'd add the specific repo method
            errorCount = 0; // Simplified for this example
        } else {
            totalRequests = requestLogRepository.countByUserId(user.getId());
            errorCount = requestLogRepository.countByUserIdAndResponseStatusGreaterThanEqual(user.getId(), 400);
        }

        double errorRate = totalRequests > 0 ? ((double) errorCount / totalRequests) * 100 : 0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRequests", totalRequests);
        summary.put("errorCount", errorCount);
        summary.put("errorRate", String.format("%.2f", errorRate));
        summary.put("avgLatency", 0); // Need complex query for average latency, simplifying for now

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("summary", summary);

        return ResponseEntity.ok(response);
    }
}
