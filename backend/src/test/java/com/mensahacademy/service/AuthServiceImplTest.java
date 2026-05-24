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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @Mock
    private EmailService emailService;

    @Mock
    private RevokedTokenRepository revokedTokenRepository;

    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        authService = new AuthServiceImpl(userRepository, passwordEncoder, jwtTokenProvider, emailService, revokedTokenRepository);
    }

    // --- Registration Tests ---

    @Test
    void register_withValidRequest_createsUserWithStudentParentRole() {
        RegisterRequest request = new RegisterRequest("test@example.com", "Password1", "John Doe");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password1")).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(jwtTokenProvider.generateToken(any(User.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals(1L, response.getUserId());
        assertEquals("test@example.com", response.getEmail());
        assertEquals("John Doe", response.getFullName());
        assertEquals(Role.STUDENT_PARENT, response.getRole());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertEquals(Role.STUDENT_PARENT, savedUser.getRole());
        assertEquals("hashedPassword", savedUser.getPasswordHash());
        assertFalse(savedUser.isEmailVerified());
        assertNotNull(savedUser.getEmailVerificationToken());
    }

    @Test
    void register_withDuplicateEmail_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("existing@example.com", "Password1", "Jane Doe");

        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        ValidationException exception = assertThrows(ValidationException.class,
                () -> authService.register(request));

        assertEquals("Email is already in use", exception.getMessage());
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_withWeakPassword_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("test@example.com", "weak", "John Doe");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);

        ValidationException exception = assertThrows(ValidationException.class,
                () -> authService.register(request));

        assertTrue(exception.getMessage().contains("Password must be at least 8 characters"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_sendsVerificationEmail() {
        RegisterRequest request = new RegisterRequest("test@example.com", "Password1", "John Doe");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password1")).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(jwtTokenProvider.generateToken(any(User.class))).thenReturn("jwt-token");

        authService.register(request);

        verify(emailService).sendVerificationEmail(eq("test@example.com"), eq("John Doe"), anyString());
    }

    @Test
    void register_generatesUniqueVerificationToken() {
        RegisterRequest request = new RegisterRequest("test@example.com", "Password1", "John Doe");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password1")).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(jwtTokenProvider.generateToken(any(User.class))).thenReturn("jwt-token");

        authService.register(request);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertNotNull(savedUser.getEmailVerificationToken());
        assertFalse(savedUser.getEmailVerificationToken().isEmpty());
    }

    // --- Login Tests ---

    private User createVerifiedUser() {
        User user = new User();
        user.setId(1L);
        user.setEmail("test@example.com");
        user.setPasswordHash("hashedPassword");
        user.setFullName("Test User");
        user.setRole(Role.STUDENT_PARENT);
        user.setEmailVerified(true);
        user.setFailedLoginAttempts(0);
        user.setLockoutUntil(null);
        return user;
    }

    @Test
    void login_withValidCredentials_returnsAuthResponse() {
        User testUser = createVerifiedUser();
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken(testUser)).thenReturn("jwt-token");

        AuthResponse response = authService.login(new LoginRequest("test@example.com", "password123"));

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals(1L, response.getUserId());
        assertEquals("test@example.com", response.getEmail());
        assertEquals("Test User", response.getFullName());
        assertEquals(Role.STUDENT_PARENT, response.getRole());
    }

    @Test
    void login_withValidCredentials_resetsFailedAttempts() {
        User testUser = createVerifiedUser();
        testUser.setFailedLoginAttempts(3);
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken(testUser)).thenReturn("jwt-token");

        authService.login(new LoginRequest("test@example.com", "password123"));

        assertEquals(0, testUser.getFailedLoginAttempts());
        assertNull(testUser.getLockoutUntil());
        verify(userRepository).save(testUser);
    }

    @Test
    void login_withNonExistentEmail_throwsValidationException() {
        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        ValidationException ex = assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("unknown@example.com", "password123")));

        assertEquals("Invalid email or password", ex.getMessage());
    }

    @Test
    void login_withWrongPassword_throwsValidationException() {
        User testUser = createVerifiedUser();
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongpassword", "hashedPassword")).thenReturn(false);

        ValidationException ex = assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("test@example.com", "wrongpassword")));

        assertEquals("Invalid email or password", ex.getMessage());
    }

    @Test
    void login_withWrongPassword_incrementsFailedAttempts() {
        User testUser = createVerifiedUser();
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongpassword", "hashedPassword")).thenReturn(false);

        assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("test@example.com", "wrongpassword")));

        assertEquals(1, testUser.getFailedLoginAttempts());
        verify(userRepository).save(testUser);
    }

    @Test
    void login_afterFifthFailedAttempt_locksAccount() {
        User testUser = createVerifiedUser();
        testUser.setFailedLoginAttempts(4); // Already 4 failed attempts
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongpassword", "hashedPassword")).thenReturn(false);

        assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("test@example.com", "wrongpassword")));

        assertEquals(5, testUser.getFailedLoginAttempts());
        assertNotNull(testUser.getLockoutUntil());
        assertTrue(testUser.getLockoutUntil().isAfter(LocalDateTime.now().plusMinutes(14)));
        assertTrue(testUser.getLockoutUntil().isBefore(LocalDateTime.now().plusMinutes(16)));
    }

    @Test
    void login_withLockedAccount_throwsAccountLockedException() {
        User testUser = createVerifiedUser();
        testUser.setLockoutUntil(LocalDateTime.now().plusMinutes(10));
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));

        AccountLockedException ex = assertThrows(AccountLockedException.class,
                () -> authService.login(new LoginRequest("test@example.com", "password123")));

        assertTrue(ex.getMessage().contains("Account temporarily locked"));
        assertTrue(ex.getMessage().contains("minutes"));
    }

    @Test
    void login_withExpiredLockout_allowsLogin() {
        User testUser = createVerifiedUser();
        testUser.setLockoutUntil(LocalDateTime.now().minusMinutes(1)); // Lockout expired
        testUser.setFailedLoginAttempts(5);
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken(testUser)).thenReturn("jwt-token");

        AuthResponse response = authService.login(new LoginRequest("test@example.com", "password123"));

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals(0, testUser.getFailedLoginAttempts());
        assertNull(testUser.getLockoutUntil());
    }

    @Test
    void login_withUnverifiedEmail_throwsValidationException() {
        User testUser = createVerifiedUser();
        testUser.setEmailVerified(false);
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));

        ValidationException ex = assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("test@example.com", "password123")));

        assertEquals("Please verify your email before logging in.", ex.getMessage());
    }

    @Test
    void login_genericErrorMessage_doesNotRevealWhichFieldIsWrong() {
        // Non-existent email
        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());
        ValidationException emailEx = assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("unknown@example.com", "password123")));

        // Wrong password
        User testUser = createVerifiedUser();
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongpassword", "hashedPassword")).thenReturn(false);
        ValidationException passwordEx = assertThrows(ValidationException.class,
                () -> authService.login(new LoginRequest("test@example.com", "wrongpassword")));

        // Both should have the exact same error message
        assertEquals(emailEx.getMessage(), passwordEx.getMessage());
        assertEquals("Invalid email or password", emailEx.getMessage());
    }

    // --- Logout Tests ---

    @Test
    void logout_extractsJtiAndStoresRevokedToken() {
        String token = "valid-jwt-token";
        String jti = "unique-jti-123";
        Date expiration = new Date(System.currentTimeMillis() + 3600000); // 1 hour from now

        when(jwtTokenProvider.getJtiFromToken(token)).thenReturn(jti);
        when(jwtTokenProvider.getExpirationFromToken(token)).thenReturn(expiration);
        when(revokedTokenRepository.save(any(RevokedToken.class))).thenAnswer(invocation -> invocation.getArgument(0));

        authService.logout(token);

        ArgumentCaptor<RevokedToken> captor = ArgumentCaptor.forClass(RevokedToken.class);
        verify(revokedTokenRepository).save(captor.capture());
        RevokedToken saved = captor.getValue();
        assertEquals(jti, saved.getTokenJti());
        assertNotNull(saved.getExpiresAt());
    }

    // --- Email Verification Tests ---

    @Test
    void verifyEmail_withValidToken_setsEmailVerifiedAndClearsToken() {
        User user = new User();
        user.setId(1L);
        user.setEmail("test@example.com");
        user.setEmailVerified(false);
        user.setEmailVerificationToken("valid-token");

        when(userRepository.findByEmailVerificationToken("valid-token")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        authService.verifyEmail("valid-token");

        assertTrue(user.isEmailVerified());
        assertNull(user.getEmailVerificationToken());
        verify(userRepository).save(user);
    }

    @Test
    void verifyEmail_withInvalidToken_throwsResourceNotFoundException() {
        when(userRepository.findByEmailVerificationToken("invalid-token")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> authService.verifyEmail("invalid-token"));

        verify(userRepository, never()).save(any());
    }
}
