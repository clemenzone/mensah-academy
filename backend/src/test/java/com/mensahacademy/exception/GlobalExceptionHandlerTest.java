package com.mensahacademy.exception;

import com.mensahacademy.dto.ErrorResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;

    @BeforeEach
    void setUp() {
        handler = new GlobalExceptionHandler();
    }

    @Test
    void handleNotFound_returns404WithCorrectBody() {
        ResourceNotFoundException ex = new ResourceNotFoundException("Course not found with id: 1");

        ResponseEntity<ErrorResponse> response = handler.handleNotFound(ex);

        assertEquals(404, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("NOT_FOUND", response.getBody().getCode());
        assertEquals("Course not found with id: 1", response.getBody().getMessage());
        assertNotNull(response.getBody().getTimestamp());
    }

    @Test
    void handleNotFound_withResourceNameConstructor_returns404() {
        ResourceNotFoundException ex = new ResourceNotFoundException("Course", 42L);

        ResponseEntity<ErrorResponse> response = handler.handleNotFound(ex);

        assertEquals(404, response.getStatusCode().value());
        assertEquals("Course not found with id: 42", response.getBody().getMessage());
    }

    @Test
    void handleForbidden_returns403WithGenericMessage() {
        AccessDeniedException ex = new AccessDeniedException("Not authorized");

        ResponseEntity<ErrorResponse> response = handler.handleForbidden(ex);

        assertEquals(403, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("FORBIDDEN", response.getBody().getCode());
        assertEquals("Access denied", response.getBody().getMessage());
        assertNotNull(response.getBody().getTimestamp());
    }

    @Test
    void handleValidation_returns400WithMessage() {
        ValidationException ex = new ValidationException("Email already in use");

        ResponseEntity<ErrorResponse> response = handler.handleValidation(ex);

        assertEquals(400, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("VALIDATION_ERROR", response.getBody().getCode());
        assertEquals("Email already in use", response.getBody().getMessage());
        assertNotNull(response.getBody().getTimestamp());
    }

    @Test
    void handleLocked_returns423WithMessage() {
        AccountLockedException ex = new AccountLockedException("Account temporarily locked. Try again in 15 minutes.");

        ResponseEntity<ErrorResponse> response = handler.handleLocked(ex);

        assertEquals(423, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("ACCOUNT_LOCKED", response.getBody().getCode());
        assertEquals("Account temporarily locked. Try again in 15 minutes.", response.getBody().getMessage());
        assertNotNull(response.getBody().getTimestamp());
    }
}
