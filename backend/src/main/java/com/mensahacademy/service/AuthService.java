package com.mensahacademy.service;

import com.mensahacademy.dto.AuthResponse;
import com.mensahacademy.dto.LoginRequest;
import com.mensahacademy.dto.RegisterRequest;

/**
 * Service interface for authentication operations.
 */
public interface AuthService {

    /**
     * Registers a new user with the given details.
     *
     * @param request the registration request containing email, password, and full name
     * @return AuthResponse with JWT token and user info
     */
    AuthResponse register(RegisterRequest request);

    /**
     * Authenticates a user with email and password credentials.
     * Handles account lockout logic and failed attempt tracking.
     *
     * @param request the login request containing email and password
     * @return AuthResponse with JWT token and user info
     */
    AuthResponse login(LoginRequest request);

    /**
     * Logs out the user by revoking the current JWT token.
     * Extracts the JTI from the token and stores it in the revoked_tokens table.
     *
     * @param token the JWT token to revoke
     */
    void logout(String token);

    /**
     * Verifies a user's email address using the verification token.
     * Sets emailVerified to true and clears the verification token.
     *
     * @param token the email verification token
     */
    void verifyEmail(String token);
}
