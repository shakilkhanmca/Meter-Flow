package com.meterflow.controller;

import com.meterflow.dto.ApiConfigRequest;
import com.meterflow.model.ApiConfig;
import com.meterflow.model.User;
import com.meterflow.repository.ApiConfigRepository;
import com.meterflow.repository.UserRepository;
import com.meterflow.security.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/apis")
public class ApiConfigController {

    @Autowired
    private ApiConfigRepository apiConfigRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow();
    }

    @GetMapping
    public ResponseEntity<List<ApiConfig>> getAllApis() {
        return ResponseEntity.ok(apiConfigRepository.findByUser(getCurrentUser()));
    }

    @PostMapping
    public ResponseEntity<ApiConfig> createApi(@Valid @RequestBody ApiConfigRequest request) {
        User user = getCurrentUser();

        ApiConfig apiConfig = ApiConfig.builder()
                .user(user)
                .name(request.getName())
                .targetUrl(request.getTargetUrl())
                .rateLimitWindowMs(request.getRateLimitWindowMs() != null ? request.getRateLimitWindowMs() : 60000)
                .rateLimitMaxRequests(request.getRateLimitMaxRequests() != null ? request.getRateLimitMaxRequests() : 100)
                .active(true)
                .build();

        return ResponseEntity.ok(apiConfigRepository.save(apiConfig));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getApi(@PathVariable Long id) {
        User user = getCurrentUser();
        return apiConfigRepository.findById(id)
                .filter(api -> api.getUser().getId().equals(user.getId()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteApi(@PathVariable Long id) {
        User user = getCurrentUser();
        return apiConfigRepository.findById(id)
                .filter(api -> api.getUser().getId().equals(user.getId()))
                .map(api -> {
                    apiConfigRepository.delete(api);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
