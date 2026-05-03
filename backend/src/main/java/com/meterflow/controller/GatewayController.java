package com.meterflow.controller;

import com.meterflow.model.ApiConfig;
import com.meterflow.model.ApiKey;
import com.meterflow.model.RequestLog;
import com.meterflow.repository.ApiConfigRepository;
import com.meterflow.repository.ApiKeyRepository;
import com.meterflow.repository.RequestLogRepository;
import com.meterflow.service.ApiKeyService;
import com.meterflow.service.RateLimitService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.Enumeration;
import java.util.List;

@RestController
@RequestMapping("/gateway")
public class GatewayController {

    private static final Logger logger = LoggerFactory.getLogger(GatewayController.class);

    @Autowired
    private ApiConfigRepository apiConfigRepository;

    @Autowired
    private ApiKeyRepository apiKeyRepository;

    @Autowired
    private ApiKeyService apiKeyService;

    @Autowired
    private RateLimitService rateLimitService;

    @Autowired
    private RequestLogRepository requestLogRepository;

    private final RestTemplate restTemplate = new RestTemplate();

    @RequestMapping(
        value = "/{apiId}/**",
        method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
                  RequestMethod.DELETE, RequestMethod.PATCH}
    )
    public ResponseEntity<?> proxyRequest(@PathVariable Long apiId,
                                          HttpServletRequest request) {
        long startTime = System.currentTimeMillis();
        String rawApiKey = request.getHeader("x-api-key");

        // 1. Check API key header exists
        if (rawApiKey == null || rawApiKey.isBlank()) {
            return ResponseEntity.status(401)
                    .body("{\"error\": \"API key is missing. Send x-api-key header.\"}");
        }

        // 2. Load the API config
        ApiConfig apiConfig = apiConfigRepository.findById(apiId).orElse(null);
        if (apiConfig == null || !apiConfig.isActive()) {
            return ResponseEntity.status(404)
                    .body("{\"error\": \"API not found or inactive\"}");
        }

        // 3. Validate API Key against all active keys belonging to this API's owner
        List<ApiKey> userKeys = apiKeyRepository.findByUserAndActiveTrue(apiConfig.getUser());
        ApiKey matchedKey = null;
        for (ApiKey key : userKeys) {
            if (apiKeyService.verifyApiKey(rawApiKey, key.getKeyHash())) {
                matchedKey = key;
                break;
            }
        }

        if (matchedKey == null) {
            return ResponseEntity.status(401)
                    .body("{\"error\": \"Invalid API key\"}");
        }

        // 4. Rate Limiting (Redis)
        boolean allowed = rateLimitService.isAllowed(
                apiConfig.getId(),
                matchedKey.getId(),
                apiConfig.getRateLimitMaxRequests(),
                apiConfig.getRateLimitWindowMs()
        );
        if (!allowed) {
            return ResponseEntity.status(429)
                    .body("{\"error\": \"Rate limit exceeded. Try again later.\"}");
        }

        // 5. Build target URL
        String targetPath = request.getRequestURI()
                .substring(("/gateway/" + apiId).length());
        String query = request.getQueryString() != null
                ? "?" + request.getQueryString() : "";
        String fullTargetUrl = apiConfig.getTargetUrl() + targetPath + query;

        // 6. Forward headers (strip host and x-api-key)
        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String headerName = headerNames.nextElement();
            if (!headerName.equalsIgnoreCase("host")
                    && !headerName.equalsIgnoreCase("x-api-key")) {
                headers.add(headerName, request.getHeader(headerName));
            }
        }

        // 7. Read request body
        HttpEntity<byte[]> httpEntity;
        try {
            byte[] body = request.getInputStream().readAllBytes();
            httpEntity = new HttpEntity<>(body, headers);
        } catch (Exception e) {
            logger.error("Error reading request body", e);
            httpEntity = new HttpEntity<>(headers);
        }

        // 8. Proxy the request
        ResponseEntity<byte[]> responseEntity;
        int status;
        try {
            responseEntity = restTemplate.exchange(
                    new URI(fullTargetUrl),
                    HttpMethod.valueOf(request.getMethod()),
                    httpEntity,
                    byte[].class
            );
            status = responseEntity.getStatusCode().value();
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            status = e.getStatusCode().value();
            responseEntity = ResponseEntity.status(status)
                    .headers(e.getResponseHeaders())
                    .body(e.getResponseBodyAsByteArray());
        } catch (Exception e) {
            logger.error("Error proxying request to: {}", fullTargetUrl, e);
            status = 502;
            responseEntity = ResponseEntity.status(502)
                    .body("{\"error\": \"Bad Gateway — could not reach target URL\"}".getBytes());
        }

        // 9. Save request log directly to MySQL (async to not slow down response)
        long latency = System.currentTimeMillis() - startTime;
        saveRequestLog(matchedKey, apiConfig, targetPath, request.getMethod(), status, latency,
                request.getRemoteAddr());

        return responseEntity;
    }

    /**
     * Saves a request log to MySQL asynchronously so it doesn't add latency to the proxy response.
     */
    @Async
    protected void saveRequestLog(ApiKey apiKey, ApiConfig apiConfig,
                                  String endpoint, String method,
                                  int status, long latency, String ip) {
        try {
            RequestLog log = RequestLog.builder()
                    .apiKeyId(apiKey.getId())
                    .apiConfigId(apiConfig.getId())
                    .userId(apiConfig.getUser().getId())
                    .endpoint(endpoint.isBlank() ? "/" : endpoint)
                    .method(method)
                    .responseStatus(status)
                    .latencyMs(latency)
                    .ipAddress(ip)
                    .build();
            requestLogRepository.save(log);
        } catch (Exception e) {
            logger.error("Failed to save request log", e);
        }
    }
}
