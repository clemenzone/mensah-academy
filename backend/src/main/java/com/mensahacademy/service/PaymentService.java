package com.mensahacademy.service;

import com.mensahacademy.dto.CheckoutSessionResponse;

/**
 * Service interface for payment processing via Stripe.
 */
public interface PaymentService {

    /**
     * Creates a Stripe Checkout Session for course enrollment.
     *
     * @param userId the ID of the user initiating the checkout
     * @param courseId the ID of the course to enroll in
     * @return response containing the Stripe checkout session URL
     */
    CheckoutSessionResponse createCheckoutSession(Long userId, Long courseId);

    /**
     * Handles incoming Stripe webhook events.
     * Verifies the webhook signature and processes the event.
     *
     * @param payload the raw webhook payload
     * @param signature the Stripe-Signature header value
     */
    void handleWebhook(String payload, String signature);
}
