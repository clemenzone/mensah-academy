package com.mensahacademy.service;

import com.mensahacademy.dto.CreateTeacherRequest;
import com.mensahacademy.dto.UserDto;
import com.mensahacademy.entity.RevokedToken;
import com.mensahacademy.entity.Role;
import com.mensahacademy.entity.User;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.RevokedTokenRepository;
import com.mensahacademy.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * Implementation of UserService for admin user management operations.
 */
@Service
public class UserServiceImpl implements UserService {

    private static final String TEMP_PASSWORD_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final int TEMP_PASSWORD_LENGTH = 12;

    private final UserRepository userRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SecureRandom secureRandom;

    public UserServiceImpl(UserRepository userRepository,
                           RevokedTokenRepository revokedTokenRepository,
                           PasswordEncoder passwordEncoder,
                           EmailService emailService) {
        this.userRepository = userRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.secureRandom = new SecureRandom();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDto> searchUsers(String query, Pageable pageable) {
        Page<User> users;
        if (query == null || query.isBlank()) {
            users = userRepository.findAll(pageable);
        } else {
            users = userRepository.searchByNameOrEmail(query, pageable);
        }
        return users.map(this::toUserDto);
    }

    @Override
    @Transactional
    public void changeUserRole(Long userId, Role newRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setRole(newRole);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void suspendUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (user.isSuspended()) {
            throw new ValidationException("User is already suspended");
        }

        // Set suspended flag to prevent further login
        user.setSuspended(true);
        userRepository.save(user);

        // Revoke all non-expired tokens for this user by adding a revocation entry
        // Since JWT tokens are stateless and we don't track per-user tokens,
        // the suspended flag on the user record serves as the enforcement mechanism.
        // Any existing tokens will be rejected when the auth filter checks user status.
        revokeUserTokens(user);
    }

    @Override
    @Transactional
    public void reactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!user.isSuspended()) {
            throw new ValidationException("User is not suspended");
        }

        user.setSuspended(false);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public UserDto createTeacherWithInvitation(CreateTeacherRequest request) {
        // Check if email is already in use
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email is already in use");
        }

        // Generate temporary password
        String tempPassword = generateTemporaryPassword();

        // Create teacher user
        User teacher = new User();
        teacher.setEmail(request.getEmail());
        teacher.setFullName(request.getFullName());
        teacher.setPasswordHash(passwordEncoder.encode(tempPassword));
        teacher.setRole(Role.TEACHER);
        teacher.setEmailVerified(true); // Admin-created accounts are pre-verified
        teacher.setSuspended(false);
        teacher.setFailedLoginAttempts(0);

        User savedTeacher = userRepository.save(teacher);

        // Send invitation email with temporary credentials
        emailService.sendTeacherInvitationEmail(
                savedTeacher.getEmail(),
                savedTeacher.getFullName(),
                tempPassword
        );

        return toUserDto(savedTeacher);
    }

    private void revokeUserTokens(User user) {
        // Create a revocation marker for the user's tokens.
        // Since we use JTI-based revocation and don't track active tokens per user,
        // we rely on the suspended flag being checked during authentication.
        // This method creates a revocation entry keyed by user ID as a signal.
        RevokedToken revokedToken = new RevokedToken();
        revokedToken.setTokenJti("user-suspended-" + user.getId() + "-" + System.currentTimeMillis());
        revokedToken.setExpiresAt(LocalDateTime.now().plusHours(24));
        revokedTokenRepository.save(revokedToken);
    }

    private String generateTemporaryPassword() {
        StringBuilder password = new StringBuilder(TEMP_PASSWORD_LENGTH);
        for (int i = 0; i < TEMP_PASSWORD_LENGTH; i++) {
            int index = secureRandom.nextInt(TEMP_PASSWORD_CHARS.length());
            password.append(TEMP_PASSWORD_CHARS.charAt(index));
        }
        return password.toString();
    }

    private UserDto toUserDto(User user) {
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.isEmailVerified(),
                user.isSuspended(),
                user.getCreatedAt()
        );
    }
}
