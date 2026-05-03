package com.meterflow.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ApiConfigRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String targetUrl;

    private Integer rateLimitWindowMs;
    private Integer rateLimitMaxRequests;
}
