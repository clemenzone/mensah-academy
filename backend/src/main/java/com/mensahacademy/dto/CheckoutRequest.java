package com.mensahacademy.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for creating a Stripe checkout session for course enrollment.
 */
public class CheckoutRequest {

    @NotNull(message = "Course ID is required")
    private Long courseId;

    public CheckoutRequest() {
    }

    public CheckoutRequest(Long courseId) {
        this.courseId = courseId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }
}
