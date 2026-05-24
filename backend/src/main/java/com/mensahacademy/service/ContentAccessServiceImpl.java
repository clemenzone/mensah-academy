package com.mensahacademy.service;

import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.EnrollmentRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

/**
 * Implementation of ContentAccessService that checks enrollment status
 * or course teacher ownership to determine content access.
 */
@Service
public class ContentAccessServiceImpl implements ContentAccessService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;

    public ContentAccessServiceImpl(EnrollmentRepository enrollmentRepository,
                                    CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
    }

    @Override
    public void verifyContentAccess(Long userId, Long courseId) {
        if (!hasContentAccess(userId, courseId)) {
            throw new AccessDeniedException(
                    "You must be enrolled in this course to access its content");
        }
    }

    @Override
    public boolean hasContentAccess(Long userId, Long courseId) {
        // Check if user is enrolled
        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            return true;
        }

        // Check if user is the course teacher
        return courseRepository.findById(courseId)
                .map(course -> course.getTeacher().getId().equals(userId))
                .orElse(false);
    }
}
