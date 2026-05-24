package com.mensahacademy.service;

import com.mensahacademy.dto.EnrollmentDto;

import java.util.List;

/**
 * Service interface for enrollment management.
 */
public interface EnrollmentService {

    /**
     * Creates an enrollment record for a user in a course.
     *
     * @param userId the ID of the user to enroll
     * @param courseId the ID of the course
     * @param paymentIntentId the Stripe payment intent ID
     */
    void createEnrollment(Long userId, Long courseId, String paymentIntentId);

    /**
     * Checks if a user is enrolled in a specific course.
     *
     * @param userId the user's ID
     * @param courseId the course's ID
     * @return true if the user is enrolled
     */
    boolean isEnrolled(Long userId, Long courseId);

    /**
     * Returns all enrollments for a given user.
     *
     * @param userId the user's ID
     * @return list of enrollment DTOs
     */
    List<EnrollmentDto> getUserEnrollments(Long userId);
}
