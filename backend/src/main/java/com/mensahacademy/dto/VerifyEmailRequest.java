package com.mensahacademy.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request DTO for email verification.
 */
public class VerifyEmailRequest {

    @NotBlank(message = "Verification token is required")
    private String token;

    public VerifyEmailRequest() {
    }

    public VerifyEmailRequest(String token) {
        this.token = token;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
