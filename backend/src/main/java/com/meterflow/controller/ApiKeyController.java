package com.meterflow.controller;

import com.meterflow.model.ApiKey;
import com.meterflow.model.User;
import com.meterflow.repository.UserRepository;
import com.meterflow.security.UserDetailsImpl;
import com.meterflow.service.ApiKeyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/apikeys")
public class ApiKeyController {

    @Autowired
    private ApiKeyService apiKeyService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.meterflow.repository.ApiKeyRepository apiKeyRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow();
    }

    @GetMapping
    public ResponseEntity<?> getUserApiKeys() {
        User user = getCurrentUser();
        List<ApiKey> keys = apiKeyService.getUserApiKeys(user);
        return ResponseEntity.ok(keys);
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generateApiKey(@RequestBody Map<String, String> request) {
        User user = getCurrentUser();
        String name = request.get("name");

        String rawKey = apiKeyService.generateNewApiKey();
        String hashedKey = apiKeyService.hashApiKey(rawKey);

        ApiKey apiKey = ApiKey.builder()
                .user(user)
                .name(name == null ? "Default Key" : name)
                .keyHash(hashedKey)
                .active(true)
                .build();

        ApiKey savedKey = apiKeyRepository.save(apiKey);
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", savedKey.getId());
        response.put("name", savedKey.getName());
        response.put("rawKey", rawKey); // ONLY RETURNED ONCE!
        response.put("createdAt", savedKey.getCreatedAt());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/revoke")
    public ResponseEntity<?> revokeApiKey(@PathVariable Long id) {
        User user = getCurrentUser();
        apiKeyService.revokeApiKey(id, user);
        return ResponseEntity.ok().build();
    }
}
