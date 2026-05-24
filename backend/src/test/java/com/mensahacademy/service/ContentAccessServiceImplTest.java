package com.mensahacademy.service;

import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.CourseStatus;
import com.mensahacademy.entity.Role;
import com.mensahacademy.entity.User;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.EnrollmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContentAccessServiceImplTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private CourseRepository courseRepository;

    private ContentAccessServiceImpl contentAccessService;

    private User teacher;
    private User student;
    private Course course;

    @BeforeEach
    void setUp() {
        contentAccessService = new ContentAccessServiceImpl(enrollmentRepository, courseRepository);

        teacher = new User();
        teacher.setId(1L);
        teacher.setEmail("teacher@example.com");
        teacher.setRole(Role.TEACHER);

        student = new User();
        student.setId(2L);
        student.setEmail("student@example.com");
        student.setRole(Role.STUDENT_PARENT);

        course = new Course();
        course.setId(10L);
        course.setTitle("Test Course");
        course.setCategory("Math");
        course.setPrice(new BigDecimal("49.99"));
        course.setStatus(CourseStatus.PUBLISHED);
        course.setTeacher(teacher);
    }

    @Test
    void hasContentAccess_enrolledUser_returnsTrue() {
        when(enrollmentRepository.existsByUserIdAndCourseId(2L, 10L)).thenReturn(true);

        assertTrue(contentAccessService.hasContentAccess(2L, 10L));
    }

    @Test
    void hasContentAccess_courseTeacher_returnsTrue() {
        when(enrollmentRepository.existsByUserIdAndCourseId(1L, 10L)).thenReturn(false);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(course));

        assertTrue(contentAccessService.hasContentAccess(1L, 10L));
    }

    @Test
    void hasContentAccess_notEnrolledNotTeacher_returnsFalse() {
        when(enrollmentRepository.existsByUserIdAndCourseId(99L, 10L)).thenReturn(false);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(course));

        assertFalse(contentAccessService.hasContentAccess(99L, 10L));
    }

    @Test
    void hasContentAccess_courseNotFound_returnsFalse() {
        when(enrollmentRepository.existsByUserIdAndCourseId(2L, 999L)).thenReturn(false);
        when(courseRepository.findById(999L)).thenReturn(Optional.empty());

        assertFalse(contentAccessService.hasContentAccess(2L, 999L));
    }

    @Test
    void verifyContentAccess_enrolledUser_doesNotThrow() {
        when(enrollmentRepository.existsByUserIdAndCourseId(2L, 10L)).thenReturn(true);

        assertDoesNotThrow(() -> contentAccessService.verifyContentAccess(2L, 10L));
    }

    @Test
    void verifyContentAccess_courseTeacher_doesNotThrow() {
        when(enrollmentRepository.existsByUserIdAndCourseId(1L, 10L)).thenReturn(false);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(course));

        assertDoesNotThrow(() -> contentAccessService.verifyContentAccess(1L, 10L));
    }

    @Test
    void verifyContentAccess_notEnrolledNotTeacher_throwsAccessDeniedException() {
        when(enrollmentRepository.existsByUserIdAndCourseId(99L, 10L)).thenReturn(false);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(course));

        AccessDeniedException ex = assertThrows(AccessDeniedException.class,
                () -> contentAccessService.verifyContentAccess(99L, 10L));

        assertTrue(ex.getMessage().contains("enrolled"));
    }
}
