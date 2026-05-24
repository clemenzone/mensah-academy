package com.mensahacademy.service;

import com.mensahacademy.dto.CourseDto;
import com.mensahacademy.dto.CreateCourseRequest;
import com.mensahacademy.dto.UpdateCourseRequest;
import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.CourseStatus;
import com.mensahacademy.entity.User;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.EnrollmentRepository;
import com.mensahacademy.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of CourseService handling course CRUD operations.
 */
@Service
@Transactional
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseServiceImpl(CourseRepository courseRepository,
                            UserRepository userRepository,
                            EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Override
    public Course createCourse(CreateCourseRequest request, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("User", teacherId));

        Course course = new Course();
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setCategory(request.getCategory());
        course.setPrice(request.getPrice());
        course.setStatus(CourseStatus.DRAFT);
        course.setTeacher(teacher);

        return courseRepository.save(course);
    }

    @Override
    public Course updateCourse(Long courseId, UpdateCourseRequest request, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setCategory(request.getCategory());
        course.setPrice(request.getPrice());

        if (request.getStatus() != null) {
            course.setStatus(request.getStatus());
        }

        return courseRepository.save(course);
    }

    @Override
    public void deleteCourse(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        long enrollmentCount = enrollmentRepository.countByCourseId(courseId);
        if (enrollmentCount > 0) {
            throw new ValidationException("Cannot delete course with active enrollments. " +
                    enrollmentCount + " student(s) are currently enrolled.");
        }

        courseRepository.delete(course);
    }

    @Override
    @Transactional(readOnly = true)
    public Course getCourseById(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CourseDto> listPublishedCourses(Pageable pageable) {
        return courseRepository.findByStatus(CourseStatus.PUBLISHED, pageable)
                .map(CourseDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CourseDto> searchCourses(String query, Pageable pageable) {
        return courseRepository.searchByTitleOrCategory(query, CourseStatus.PUBLISHED, pageable)
                .map(CourseDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseDto> getTeacherCourses(Long teacherId) {
        return courseRepository.findByTeacherId(teacherId).stream()
                .map(CourseDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CourseDto> listAllCourses(Pageable pageable) {
        return courseRepository.findAll(pageable)
                .map(CourseDto::fromEntity);
    }

    @Override
    public Course unpublishCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        course.setStatus(CourseStatus.UNPUBLISHED);
        return courseRepository.save(course);
    }
}
