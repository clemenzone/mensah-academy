package com.mensahacademy.controller;

import com.mensahacademy.dto.TransactionDto;
import com.mensahacademy.entity.TransactionStatus;
import com.mensahacademy.repository.TransactionRepository;
import com.mensahacademy.service.PaymentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

/**
 * REST controller for payment-related endpoints.
 * Handles Stripe webhooks and payment history retrieval.
 */
@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final TransactionRepository transactionRepository;

    public PaymentController(PaymentService paymentService,
                             TransactionRepository transactionRepository) {
        this.paymentService = paymentService;
        this.transactionRepository = transactionRepository;
    }

    /**
     * Stripe webhook handler. Receives raw payload and verifies signature.
     * This endpoint is publicly accessible (no JWT required) but protected by Stripe signature verification.
     */
    @PostMapping("/webhook")
    public ResponseEntity<Void> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String signature) {
        paymentService.handleWebhook(payload, signature);
        return ResponseEntity.ok().build();
    }

    /**
     * Get the authenticated user's payment history (paginated).
     */
    @GetMapping("/history")
    public ResponseEntity<Page<TransactionDto>> getPaymentHistory(Pageable pageable) {
        Long userId = getAuthenticatedUserId();
        Page<TransactionDto> transactions = transactionRepository.findByUserId(userId, pageable)
                .map(TransactionDto::fromEntity);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Admin endpoint: List all transactions with optional filtering.
     * Supports filtering by date range, userId, courseId, and status.
     * Restricted to ADMIN role.
     */
    @GetMapping
    public ResponseEntity<Page<TransactionDto>> listAllPayments(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) TransactionStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            Pageable pageable) {
        Page<TransactionDto> transactions = transactionRepository
                .findWithFilters(userId, courseId, status, startDate, endDate, pageable)
                .map(TransactionDto::fromEntity);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Extracts the authenticated user's ID from the SecurityContext.
     */
    private Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (Long) authentication.getCredentials();
    }
}
