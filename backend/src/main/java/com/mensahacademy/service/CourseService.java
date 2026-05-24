package com.mensahacademy.service;

import com.mensahacademy.dto.CourseDto;
import com.mensahacademy.dto.CreateCourseRequest;
import com.mensahacademy.dto.UpdateCourseRequest;
import com.mensahacademy.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Service interface for course management operations.
 */
public interface CourseService {

    /**
     * Creates a new course and associates it with the given teacher.
     * The course is created with DRAFT status.
     *
     * @param request the course creation request
     * @param teacherId the ID of the teacher creating the course
     * @return the created course
     */
    Course createCourse(CreateCourseRequest request, Long teacherId);

    /**
     * Updates an existing course. Only the owning teacher can update.
     *
     * @param courseId the ID of the course to update
     * @param request the update request with new values
     * @param teacherId the ID of the teacher requesting the update
     * @return the updated course
     */
    Course updateCourse(Long courseId, UpdateCourseRequest request, Long teacherId);

    /**
     * Deletes a course. Rejects deletion if active enrollments exist.
     * Only the owning teacher can delete.
     *
     * @param courseId the ID of the course to delete
     * @param teacherId the ID of the teacher requesting deletion
     */
    void deleteCourse(Long courseId, Long teacherId);

    /**
     * Gets a single course by ID.
     *
     * @param courseId the course ID
     * @return the course entity
     */
    Course getCourseById(Long courseId);

    /**
     * Lists all published courses with pagination.
     *
     * @param pageable pagination parameters
     * @return a page of published course DTOs
     */
    Page<CourseDto> listPublishedCourses(Pageable pageable);

    /**
     * Searches courses by title or category (only published courses).
     *
     * @param query the search query
     * @param pageable pagination parameters
     * @return a page of matching course DTOs
     */
    Page<CourseDto> searchCourses(String query, Pageable pageable);

    /**
     * Returns all courses belonging to a specific teacher.
     *
     * @param teacherId the teacher's user ID
     * @return list of the teacher's course DTOs
     */
    List<CourseDto> getTeacherCourses(Long teacherId);

    /**
     * Lists all courses regardless of status with pagination. Admin only.
     *
     * @param pageable pagination parameters
     * @return a page of all course DTOs
     */
    Page<CourseDto> listAllCourses(Pageable pageable);

    /**
     * Unpublishes a course by setting its status to UNPUBLISHED. Admin only.
     *
     * @param courseId the ID of the course to unpublish
     * @return the updated course
     */
    Course unpublishCourse(Long courseId);
}
