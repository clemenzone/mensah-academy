package com.mensahacademy.dto;

import com.mensahacademy.entity.Role;

import java.time.LocalDateTime;

/**
 * DTO representing a user record for admin management views.
 */
public class UserDto {

    private Long id;
    private String email;
    private String fullName;
    private Role role;
    private boolean emailVerified;
    private boolean suspended;
    private LocalDateTime createdAt;

    public UserDto() {
    }

    public UserDto(Long id, String email, String fullName, Role role,
                   boolean emailVerified, boolean suspended, LocalDateTime createdAt) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.emailVerified = emailVerified;
        this.suspended = suspended;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public boolean isSuspended() {
        return suspended;
    }

    public void setSuspended(boolean suspended) {
        this.suspended = suspended;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
