package com.mensahacademy.controller;

import com.mensahacademy.dto.CourseDto;
import com.mensahacademy.dto.CreateCourseRequest;
import com.mensahacademy.dto.UpdateCourseRequest;
import com.mensahacademy.entity.Course;
import com.mensahacademy.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for course management endpoints.
 */
@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    /**
     * Create a new course. Only accessible by TEACHER role.
     * The course is associated with the authenticated teacher and set to DRAFT status.
     */
    @PostMapping
    public ResponseEntity<CourseDto> createCourse(@Valid @RequestBody CreateCourseRequest request) {
        Long teacherId = getAuthenticatedUserId();
        Course course = courseService.createCourse(request, teacherId);
        return ResponseEntity.status(HttpStatus.CREATED).body(CourseDto.fromEntity(course));
    }

    /**
     * Get a single course by ID. Public endpoint.
     */
    @GetMapping("/{id}")
    public ResponseEntity<CourseDto> getCourse(@PathVariable Long id) {
        Course course = courseService.getCourseById(id);
        return ResponseEntity.ok(CourseDto.fromEntity(course));
    }

    /**
     * Update an existing course. Only the owning teacher can update.
     */
    @PutMapping("/{id}")
    public ResponseEntity<CourseDto> updateCourse(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateCourseRequest request) {
        Long teacherId = getAuthenticatedUserId();
        Course course = courseService.updateCourse(id, request, teacherId);
        return ResponseEntity.ok(CourseDto.fromEntity(course));
    }

    /**
     * Delete a course. Only the owning teacher can delete.
     * Rejects deletion if active enrollments exist.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        Long teacherId = getAuthenticatedUserId();
        courseService.deleteCourse(id, teacherId);
        return ResponseEntity.noContent().build();
    }

    /**
     * List all published courses with pagination. Public endpoint.
     */
    @GetMapping
    public ResponseEntity<Page<CourseDto>> listCourses(Pageable pageable) {
        Page<CourseDto> courses = courseService.listPublishedCourses(pageable);
        return ResponseEntity.ok(courses);
    }

    /**
     * Search courses by title or category. Public endpoint.
     */
    @GetMapping("/search")
    public ResponseEntity<Page<CourseDto>> searchCourses(@RequestParam String query, Pageable pageable) {
        Page<CourseDto> courses = courseService.searchCourses(query, pageable);
        return ResponseEntity.ok(courses);
    }

    /**
     * Get the authenticated teacher's own courses.
     */
    @GetMapping("/my-courses")
    public ResponseEntity<List<CourseDto>> getMyCourses() {
        Long teacherId = getAuthenticatedUserId();
        List<CourseDto> courses = courseService.getTeacherCourses(teacherId);
        return ResponseEntity.ok(courses);
    }

    /**
     * Admin endpoint: List ALL courses (regardless of status) with pagination.
     * Restricted to ADMIN role.
     */
    @GetMapping("/admin")
    public ResponseEntity<Page<CourseDto>> listAllCoursesAdmin(Pageable pageable) {
        Page<CourseDto> courses = courseService.listAllCourses(pageable);
        return ResponseEntity.ok(courses);
    }

    /**
     * Admin endpoint: Unpublish a course by setting its status to UNPUBLISHED.
     * Restricted to ADMIN role.
     */
    @PutMapping("/{id}/unpublish")
    public ResponseEntity<CourseDto> unpublishCourse(@PathVariable Long id) {
        Course course = courseService.unpublishCourse(id);
        return ResponseEntity.ok(CourseDto.fromEntity(course));
    }

    /**
     * Extracts the authenticated user's ID from the SecurityContext.
     * The userId is stored as the credentials in the authentication token by JwtAuthenticationFilter.
     */
    private Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (Long) authentication.getCredentials();
    }
}
