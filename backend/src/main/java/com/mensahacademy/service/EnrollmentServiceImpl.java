package com.mensahacademy.service;

import com.mensahacademy.dto.EnrollmentDto;
import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.Enrollment;
import com.mensahacademy.entity.User;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.EnrollmentRepository;
import com.mensahacademy.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of the EnrollmentService interface.
 */
@Service
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public EnrollmentServiceImpl(EnrollmentRepository enrollmentRepository,
                                 UserRepository userRepository,
                                 CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
    }

    @Override
    @Transactional
    public void createEnrollment(Long userId, Long courseId, String paymentIntentId) {
        // Check if already enrolled to avoid duplicates
        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            return;
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found: " + courseId));

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setCourse(course);
        enrollment.setStripePaymentIntentId(paymentIntentId);

        enrollmentRepository.save(enrollment);
    }

    @Override
    public boolean isEnrolled(Long userId, Long courseId) {
        return enrollmentRepository.existsByUserIdAndCourseId(userId, courseId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentDto> getUserEnrollments(Long userId) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserId(userId);
        return enrollments.stream()
                .map(EnrollmentDto::fromEntity)
                .collect(Collectors.toList());
    }
}
