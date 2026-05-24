package com.mensahacademy.dto;

import com.mensahacademy.entity.Role;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for changing a user's role.
 */
public class ChangeRoleRequest {

    @NotNull(message = "Role is required")
    private Role role;

    public ChangeRoleRequest() {
    }

    public ChangeRoleRequest(Role role) {
        this.role = role;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
