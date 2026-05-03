package com.meterflow.service;

import com.meterflow.model.ApiKey;
import com.meterflow.model.User;
import com.meterflow.repository.ApiKeyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
public class ApiKeyService {
    @Autowired
    private ApiKeyRepository apiKeyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final SecureRandom secureRandom = new SecureRandom();
    private static final Base64.Encoder base64Encoder = Base64.getUrlEncoder();

    public String generateNewApiKey() {
        byte[] randomBytes = new byte[24];
        secureRandom.nextBytes(randomBytes);
        return "mf_" + base64Encoder.encodeToString(randomBytes);
    }

    public String hashApiKey(String rawKey) {
        return passwordEncoder.encode(rawKey);
    }

    public boolean verifyApiKey(String rawKey, String hashedKey) {
        return passwordEncoder.matches(rawKey, hashedKey);
    }

    public ApiKey createApiKey(User user, String name) {
        String rawKey = generateNewApiKey();
        String hashedKey = hashApiKey(rawKey);

        ApiKey apiKey = ApiKey.builder()
                .user(user)
                .name(name == null ? "Default Key" : name)
                .keyHash(hashedKey)
                .active(true)
                .build();

        ApiKey savedKey = apiKeyRepository.save(apiKey);
        // We only return the raw key ONCE by temporarily setting it on the object or returning a DTO
        // Since we shouldn't save the raw key, we just return it here for the controller to display
        // We'll create a special return object for the controller
        return apiKey;
    }

    public List<ApiKey> getUserApiKeys(User user) {
        return apiKeyRepository.findByUser(user);
    }

    public void revokeApiKey(Long id, User user) {
        Optional<ApiKey> apiKeyOpt = apiKeyRepository.findById(id);
        if (apiKeyOpt.isPresent() && apiKeyOpt.get().getUser().getId().equals(user.getId())) {
            ApiKey key = apiKeyOpt.get();
            key.setActive(false);
            apiKeyRepository.save(key);
        }
    }
}
