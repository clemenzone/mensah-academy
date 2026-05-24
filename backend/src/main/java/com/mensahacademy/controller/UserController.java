package com.mensahacademy.controller;

import com.mensahacademy.dto.ChangeRoleRequest;
import com.mensahacademy.dto.CreateTeacherRequest;
import com.mensahacademy.dto.UserDto;
import com.mensahacademy.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for admin user management endpoints.
 * All endpoints are restricted to ADMIN role via SecurityConfig.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Search/list users with optional query filter and pagination.
     */
    @GetMapping
    public ResponseEntity<Page<UserDto>> searchUsers(
            @RequestParam(required = false) String query,
            Pageable pageable) {
        Page<UserDto> users = userService.searchUsers(query, pageable);
        return ResponseEntity.ok(users);
    }

    /**
     * Change a user's role.
     */
    @PutMapping("/{id}/role")
    public ResponseEntity<Void> changeUserRole(
            @PathVariable Long id,
            @Valid @RequestBody ChangeRoleRequest request) {
        userService.changeUserRole(id, request.getRole());
        return ResponseEntity.ok().build();
    }

    /**
     * Suspend a user account.
     */
    @PutMapping("/{id}/suspend")
    public ResponseEntity<Void> suspendUser(@PathVariable Long id) {
        userService.suspendUser(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Reactivate a suspended user account.
     */
    @PutMapping("/{id}/reactivate")
    public ResponseEntity<Void> reactivateUser(@PathVariable Long id) {
        userService.reactivateUser(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Create a teacher account and send an invitation email with temporary credentials.
     */
    @PostMapping("/invite-teacher")
    public ResponseEntity<UserDto> inviteTeacher(@Valid @RequestBody CreateTeacherRequest request) {
        UserDto teacher = userService.createTeacherWithInvitation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(teacher);
    }
}
