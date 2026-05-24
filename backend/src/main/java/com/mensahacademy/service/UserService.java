package com.mensahacademy.service;

import com.mensahacademy.dto.CreateTeacherRequest;
import com.mensahacademy.dto.UserDto;
import com.mensahacademy.entity.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * Service interface for admin user management operations.
 */
public interface UserService {

    /**
     * Search users by name or email with pagination.
     *
     * @param query search term to match against name or email
     * @param pageable pagination parameters
     * @return paginated list of matching users
     */
    Page<UserDto> searchUsers(String query, Pageable pageable);

    /**
     * Change a user's role immediately.
     *
     * @param userId the user ID
     * @param newRole the new role to assign
     */
    void changeUserRole(Long userId, Role newRole);

    /**
     * Suspend a user account, revoking all active tokens and preventing login.
     *
     * @param userId the user ID to suspend
     */
    void suspendUser(Long userId);

    /**
     * Reactivate a previously suspended user account.
     *
     * @param userId the user ID to reactivate
     */
    void reactivateUser(Long userId);

    /**
     * Create a new teacher account and send an invitation email with temporary credentials.
     *
     * @param request the teacher creation request containing email and full name
     * @return the created user DTO
     */
    UserDto createTeacherWithInvitation(CreateTeacherRequest request);
}
