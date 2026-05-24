package com.mensahacademy.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * Request DTO for soccer program enrollment.
 * Contains the program ID and a list of children to enroll.
 */
public class SoccerEnrollmentRequest {

    @NotNull(message = "Program ID is required")
    private Long programId;

    @NotNull(message = "At least one child enrollment form is required")
    @Valid
    private List<ChildEnrollmentForm> children;

    public SoccerEnrollmentRequest() {
    }

    public Long getProgramId() {
        return programId;
    }

    public void setProgramId(Long programId) {
        this.programId = programId;
    }

    public List<ChildEnrollmentForm> getChildren() {
        return children;
    }

    public void setChildren(List<ChildEnrollmentForm> children) {
        this.children = children;
    }
}
