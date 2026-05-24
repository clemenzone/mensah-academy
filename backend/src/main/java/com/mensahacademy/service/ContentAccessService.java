package com.mensahacademy.service;

/**
 * Service interface for content access gating.
 * Provides reusable methods to verify whether a user can access course content.
 */
public interface ContentAccessService {

    /**
     * Verifies that the user has access to the specified course content.
     * Access is granted if the user is enrolled in the course OR is the course teacher.
     * Throws AccessDeniedException if neither condition is met.
     *
     * @param userId the ID of the user requesting access
     * @param courseId the ID of the course
     * @throws org.springframework.security.access.AccessDeniedException if access is denied
     */
    void verifyContentAccess(Long userId, Long courseId);

    /**
     * Checks if a user has access to course content without throwing an exception.
     *
     * @param userId the ID of the user
     * @param courseId the ID of the course
     * @return true if the user is enrolled or is the course teacher
     */
    boolean hasContentAccess(Long userId, Long courseId);
}
