package com.mensahacademy.dto;

/**
 * Response DTO containing the Stripe checkout session URL.
 */
public class CheckoutSessionResponse {

    private String sessionUrl;

    public CheckoutSessionResponse() {
    }

    public CheckoutSessionResponse(String sessionUrl) {
        this.sessionUrl = sessionUrl;
    }

    public String getSessionUrl() {
        return sessionUrl;
    }

    public void setSessionUrl(String sessionUrl) {
        this.sessionUrl = sessionUrl;
    }
}
