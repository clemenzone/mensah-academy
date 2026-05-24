package com.mensahacademy.controller;

import com.mensahacademy.dto.CheckoutRequest;
import com.mensahacademy.dto.CheckoutSessionResponse;
import com.mensahacademy.dto.EnrollmentDto;
import com.mensahacademy.service.EnrollmentService;
import com.mensahacademy.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for enrollment-related endpoints.
 * Handles checkout session creation and enrollment listing.
 */
@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final PaymentService paymentService;
    private final EnrollmentService enrollmentService;

    public EnrollmentController(PaymentService paymentService,
                                EnrollmentService enrollmentService) {
        this.paymentService = paymentService;
        this.enrollmentService = enrollmentService;
    }

    /**
     * Create a Stripe checkout session for course enrollment.
     * Returns the session URL for frontend redirect.
     */
    @PostMapping("/checkout")
    public ResponseEntity<CheckoutSessionResponse> createCheckout(
            @Valid @RequestBody CheckoutRequest request) {
        Long userId = getAuthenticatedUserId();
        CheckoutSessionResponse response = paymentService.createCheckoutSession(userId, request.getCourseId());
        return ResponseEntity.ok(response);
    }

    /**
     * Get the authenticated user's enrollments.
     */
    @GetMapping("/my-enrollments")
    public ResponseEntity<List<EnrollmentDto>> getMyEnrollments() {
        Long userId = getAuthenticatedUserId();
        List<EnrollmentDto> enrollments = enrollmentService.getUserEnrollments(userId);
        return ResponseEntity.ok(enrollments);
    }

    /**
     * Extracts the authenticated user's ID from the SecurityContext.
     */
    private Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (Long) authentication.getCredentials();
    }
}
