package com.mensahacademy.service;

import com.mensahacademy.dto.CourseDto;
import com.mensahacademy.dto.CreateCourseRequest;
import com.mensahacademy.dto.UpdateCourseRequest;
import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.CourseStatus;
import com.mensahacademy.entity.Role;
import com.mensahacademy.entity.User;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.EnrollmentRepository;
import com.mensahacademy.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceImplTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private EnrollmentRepository enrollmentRepository;

    private CourseServiceImpl courseService;

    private User teacher;
    private Course existingCourse;

    @BeforeEach
    void setUp() {
        courseService = new CourseServiceImpl(courseRepository, userRepository, enrollmentRepository);

        teacher = new User();
        teacher.setId(1L);
        teacher.setEmail("teacher@example.com");
        teacher.setFullName("Test Teacher");
        teacher.setRole(Role.TEACHER);

        existingCourse = new Course();
        existingCourse.setId(10L);
        existingCourse.setTitle("Existing Course");
        existingCourse.setDescription("A course");
        existingCourse.setCategory("Math");
        existingCourse.setPrice(new BigDecimal("49.99"));
        existingCourse.setStatus(CourseStatus.DRAFT);
        existingCourse.setTeacher(teacher);
    }

    // --- Create Course Tests ---

    @Test
    void createCourse_withValidRequest_createsCourseWithDraftStatus() {
        CreateCourseRequest request = new CreateCourseRequest("New Course", "Description", "Science", new BigDecimal("29.99"));

        when(userRepository.findById(1L)).thenReturn(Optional.of(teacher));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course course = invocation.getArgument(0);
            course.setId(100L);
            return course;
        });

        Course result = courseService.createCourse(request, 1L);

        assertNotNull(result);
        assertEquals("New Course", result.getTitle());
        assertEquals("Description", result.getDescription());
        assertEquals("Science", result.getCategory());
        assertEquals(new BigDecimal("29.99"), result.getPrice());
        assertEquals(CourseStatus.DRAFT, result.getStatus());
        assertEquals(teacher, result.getTeacher());
    }

    @Test
    void createCourse_associatesCourseWithTeacher() {
        CreateCourseRequest request = new CreateCourseRequest("Course", "Desc", "Art", new BigDecimal("19.99"));

        when(userRepository.findById(1L)).thenReturn(Optional.of(teacher));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Course result = courseService.createCourse(request, 1L);

        assertEquals(teacher, result.getTeacher());
        assertEquals(1L, result.getTeacher().getId());
    }

    @Test
    void createCourse_withNonExistentTeacher_throwsResourceNotFoundException() {
        CreateCourseRequest request = new CreateCourseRequest("Course", "Desc", "Art", new BigDecimal("19.99"));

        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.createCourse(request, 999L));

        verify(courseRepository, never()).save(any());
    }

    // --- Update Course Tests ---

    @Test
    void updateCourse_withValidRequest_updatesFields() {
        UpdateCourseRequest request = new UpdateCourseRequest("Updated Title", "Updated Desc", "Physics", new BigDecimal("59.99"), CourseStatus.PUBLISHED);

        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Course result = courseService.updateCourse(10L, request, 1L);

        assertEquals("Updated Title", result.getTitle());
        assertEquals("Updated Desc", result.getDescription());
        assertEquals("Physics", result.getCategory());
        assertEquals(new BigDecimal("59.99"), result.getPrice());
        assertEquals(CourseStatus.PUBLISHED, result.getStatus());
    }

    @Test
    void updateCourse_withNullStatus_keepsExistingStatus() {
        UpdateCourseRequest request = new UpdateCourseRequest("Updated Title", "Updated Desc", "Physics", new BigDecimal("59.99"), null);

        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Course result = courseService.updateCourse(10L, request, 1L);

        assertEquals(CourseStatus.DRAFT, result.getStatus());
    }

    @Test
    void updateCourse_byNonOwner_throwsAccessDeniedException() {
        UpdateCourseRequest request = new UpdateCourseRequest("Title", "Desc", "Cat", new BigDecimal("10.00"), null);

        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));

        assertThrows(AccessDeniedException.class,
                () -> courseService.updateCourse(10L, request, 999L));

        verify(courseRepository, never()).save(any());
    }

    @Test
    void updateCourse_withNonExistentCourse_throwsResourceNotFoundException() {
        UpdateCourseRequest request = new UpdateCourseRequest("Title", "Desc", "Cat", new BigDecimal("10.00"), null);

        when(courseRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.updateCourse(999L, request, 1L));
    }

    // --- Delete Course Tests ---

    @Test
    void deleteCourse_withNoEnrollments_deletesCourse() {
        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));
        when(enrollmentRepository.countByCourseId(10L)).thenReturn(0L);

        courseService.deleteCourse(10L, 1L);

        verify(courseRepository).delete(existingCourse);
    }

    @Test
    void deleteCourse_withActiveEnrollments_throwsValidationException() {
        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));
        when(enrollmentRepository.countByCourseId(10L)).thenReturn(5L);

        ValidationException ex = assertThrows(ValidationException.class,
                () -> courseService.deleteCourse(10L, 1L));

        assertTrue(ex.getMessage().contains("active enrollments"));
        verify(courseRepository, never()).delete(any());
    }

    @Test
    void deleteCourse_byNonOwner_throwsAccessDeniedException() {
        when(courseRepository.findById(10L)).thenReturn(Optional.of(existingCourse));

        assertThrows(AccessDeniedException.class,
                () -> courseService.deleteCourse(10L, 999L));

        verify(courseRepository, never()).delete(any());
    }

    @Test
    void deleteCourse_withNonExistentCourse_throwsResourceNotFoundException() {
        when(courseRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.deleteCourse(999L, 1L));
    }

    // --- List Published Courses Tests ---

    @Test
    void listPublishedCourses_returnsOnlyPublishedCourses() {
        Course publishedCourse = new Course();
        publishedCourse.setId(1L);
        publishedCourse.setTitle("Published Course");
        publishedCourse.setCategory("Math");
        publishedCourse.setPrice(new BigDecimal("20.00"));
        publishedCourse.setStatus(CourseStatus.PUBLISHED);
        publishedCourse.setTeacher(teacher);

        Pageable pageable = PageRequest.of(0, 10);
        Page<Course> page = new PageImpl<>(List.of(publishedCourse), pageable, 1);

        when(courseRepository.findByStatus(CourseStatus.PUBLISHED, pageable)).thenReturn(page);

        Page<CourseDto> result = courseService.listPublishedCourses(pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("Published Course", result.getContent().get(0).getTitle());
    }

    // --- Search Courses Tests ---

    @Test
    void searchCourses_returnsMatchingPublishedCourses() {
        Course matchingCourse = new Course();
        matchingCourse.setId(2L);
        matchingCourse.setTitle("Java Programming");
        matchingCourse.setCategory("Programming");
        matchingCourse.setPrice(new BigDecimal("30.00"));
        matchingCourse.setStatus(CourseStatus.PUBLISHED);
        matchingCourse.setTeacher(teacher);

        Pageable pageable = PageRequest.of(0, 10);
        Page<Course> page = new PageImpl<>(List.of(matchingCourse), pageable, 1);

        when(courseRepository.searchByTitleOrCategory("Java", CourseStatus.PUBLISHED, pageable)).thenReturn(page);

        Page<CourseDto> result = courseService.searchCourses("Java", pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("Java Programming", result.getContent().get(0).getTitle());
    }

    // --- Get Teacher Courses Tests ---

    @Test
    void getTeacherCourses_returnsAllTeacherCourses() {
        Course course1 = new Course();
        course1.setId(1L);
        course1.setTitle("Course 1");
        course1.setCategory("Math");
        course1.setPrice(new BigDecimal("10.00"));
        course1.setStatus(CourseStatus.DRAFT);
        course1.setTeacher(teacher);

        Course course2 = new Course();
        course2.setId(2L);
        course2.setTitle("Course 2");
        course2.setCategory("Science");
        course2.setPrice(new BigDecimal("20.00"));
        course2.setStatus(CourseStatus.PUBLISHED);
        course2.setTeacher(teacher);

        when(courseRepository.findByTeacherId(1L)).thenReturn(List.of(course1, course2));

        List<CourseDto> result = courseService.getTeacherCourses(1L);

        assertEquals(2, result.size());
        assertEquals("Course 1", result.get(0).getTitle());
        assertEquals("Course 2", result.get(1).getTitle());
    }
}
