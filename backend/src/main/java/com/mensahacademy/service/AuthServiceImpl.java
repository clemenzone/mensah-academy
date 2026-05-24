package com.mensahacademy.service;

import com.mensahacademy.dto.AuthResponse;
import com.mensahacademy.dto.LoginRequest;
import com.mensahacademy.dto.RegisterRequest;
import com.mensahacademy.entity.RevokedToken;
import com.mensahacademy.entity.Role;
import com.mensahacademy.entity.User;
import com.mensahacademy.exception.AccountLockedException;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.RevokedTokenRepository;
import com.mensahacademy.repository.UserRepository;
import com.mensahacademy.security.JwtTokenProvider;
import com.mensahacademy.security.PasswordValidator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;

/**
 * Implementation of AuthService handling user registration and login with account lockout.
 */
@Service
public class AuthServiceImpl implements AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCKOUT_DURATION_MINUTES = 15;
    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;
    private final RevokedTokenRepository revokedTokenRepository;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider,
                           EmailService emailService,
                           RevokedTokenRepository revokedTokenRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.emailService = emailService;
        this.revokedTokenRepository = revokedTokenRepository;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Validate email uniqueness
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email is already in use");
        }

        // Validate password strength
        if (!PasswordValidator.isValid(request.getPassword())) {
            throw new ValidationException(
                    "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one digit");
        }

        // Create user with selected role (default to STUDENT_PARENT)
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());

        if ("TEACHER".equalsIgnoreCase(request.getRole())) {
            user.setRole(Role.TEACHER);
        } else {
            user.setRole(Role.STUDENT_PARENT);
        }
        user.setEmailVerified(true);  // Auto-verify in dev (no SMTP configured)
        user.setSuspended(false);
        user.setFailedLoginAttempts(0);

        // Generate verification token
        String verificationToken = UUID.randomUUID().toString();
        user.setEmailVerificationToken(verificationToken);

        // Save user
        User savedUser = userRepository.save(user);

        // Send verification email
        emailService.sendVerificationEmail(savedUser.getEmail(), savedUser.getFullName(), verificationToken);

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(savedUser);

        return new AuthResponse(token, savedUser.getId(), savedUser.getEmail(),
                savedUser.getFullName(), savedUser.getRole());
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        // Find user by email - return generic error if not found
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ValidationException(INVALID_CREDENTIALS_MESSAGE));

        // Check if account is locked
        if (isAccountLocked(user)) {
            long minutesRemaining = LocalDateTime.now().until(user.getLockoutUntil(), ChronoUnit.MINUTES) + 1;
            throw new AccountLockedException(
                    "Account temporarily locked. Try again in " + minutesRemaining + " minutes.");
        }

        // Check if email is verified
        if (!user.isEmailVerified()) {
            throw new ValidationException("Please verify your email before logging in.");
        }

        // Validate password
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            handleFailedLogin(user);
            throw new ValidationException(INVALID_CREDENTIALS_MESSAGE);
        }

        // Successful login - reset failed attempts
        user.setFailedLoginAttempts(0);
        user.setLockoutUntil(null);
        userRepository.save(user);

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(user);

        return new AuthResponse(token, user.getId(), user.getEmail(),
                user.getFullName(), user.getRole());
    }

    @Override
    @Transactional
    public void logout(String token) {
        String jti = jwtTokenProvider.getJtiFromToken(token);
        Date expiration = jwtTokenProvider.getExpirationFromToken(token);

        RevokedToken revokedToken = new RevokedToken();
        revokedToken.setTokenJti(jti);
        revokedToken.setExpiresAt(expiration.toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDateTime());

        revokedTokenRepository.save(revokedToken);
    }

    @Override
    @Transactional
    public void verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired verification token"));

        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        userRepository.save(user);
    }

    private boolean isAccountLocked(User user) {
        return user.getLockoutUntil() != null && LocalDateTime.now().isBefore(user.getLockoutUntil());
    }

    private void handleFailedLogin(User user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);

        if (attempts >= MAX_FAILED_ATTEMPTS) {
            user.setLockoutUntil(LocalDateTime.now().plusMinutes(LOCKOUT_DURATION_MINUTES));
        }

        userRepository.save(user);
    }
}
