package com.mensahacademy.service;

import com.mensahacademy.dto.*;
import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.LessonStatus;
import com.mensahacademy.entity.VideoLesson;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.VideoLessonRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of VideoLessonService handling CRUD, reorder, and video upload operations.
 */
@Service
public class VideoLessonServiceImpl implements VideoLessonService {

    private static final Logger logger = LoggerFactory.getLogger(VideoLessonServiceImpl.class);

    private final VideoLessonRepository videoLessonRepository;
    private final CourseRepository courseRepository;
    private final VideoProviderService videoProviderService;

    public VideoLessonServiceImpl(VideoLessonRepository videoLessonRepository,
                                  CourseRepository courseRepository,
                                  VideoProviderService videoProviderService) {
        this.videoLessonRepository = videoLessonRepository;
        this.courseRepository = courseRepository;
        this.videoProviderService = videoProviderService;
    }

    @Override
    @Transactional
    public VideoLessonDto createLesson(Long courseId, CreateLessonRequest request, Long teacherId) {
        Course course = getCourseAndVerifyOwnership(courseId, teacherId);

        VideoLesson lesson = new VideoLesson();
        lesson.setCourse(course);
        lesson.setTitle(request.getTitle());
        lesson.setDescription(request.getDescription());
        lesson.setStatus(LessonStatus.DRAFT);

        // Set order position: use provided value or append to end
        if (request.getOrderPosition() != null) {
            lesson.setOrderPosition(request.getOrderPosition());
        } else {
            long count = videoLessonRepository.countByCourseId(courseId);
            lesson.setOrderPosition((int) count + 1);
        }

        VideoLesson saved = videoLessonRepository.save(lesson);
        logger.info("Created video lesson: id={}, courseId={}, title={}", saved.getId(), courseId, saved.getTitle());

        return toDto(saved);
    }

    @Override
    @Transactional
    public VideoLessonDto updateLesson(Long courseId, Long lessonId, UpdateLessonRequest request, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);

        VideoLesson lesson = getLessonEntity(courseId, lessonId);

        if (request.getTitle() != null) {
            lesson.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            lesson.setDescription(request.getDescription());
        }
        if (request.getOrderPosition() != null) {
            lesson.setOrderPosition(request.getOrderPosition());
        }
        if (request.getStatus() != null) {
            lesson.setStatus(LessonStatus.valueOf(request.getStatus().toUpperCase()));
        }

        VideoLesson saved = videoLessonRepository.save(lesson);
        logger.info("Updated video lesson: id={}, courseId={}", lessonId, courseId);

        return toDto(saved);
    }

    @Override
    @Transactional
    public void deleteLesson(Long courseId, Long lessonId, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);

        VideoLesson lesson = getLessonEntity(courseId, lessonId);

        // Delete video from provider if it exists
        if (lesson.getVideoProviderId() != null) {
            try {
                videoProviderService.deleteVideo(lesson.getVideoProviderId());
            } catch (VideoProviderException e) {
                logger.warn("Failed to delete video from provider: providerId={}, error={}",
                        lesson.getVideoProviderId(), e.getMessage());
                // Continue with lesson deletion even if provider delete fails
            }
        }

        videoLessonRepository.delete(lesson);
        logger.info("Deleted video lesson: id={}, courseId={}", lessonId, courseId);
    }

    @Override
    @Transactional(readOnly = true)
    public VideoLessonDto getLesson(Long courseId, Long lessonId) {
        VideoLesson lesson = getLessonEntity(courseId, lessonId);
        return toDto(lesson);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VideoLessonDto> getLessonsForCourse(Long courseId) {
        // Verify course exists
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found with id: " + courseId);
        }

        List<VideoLesson> lessons = videoLessonRepository.findByCourseIdOrderByOrderPositionAsc(courseId);
        return lessons.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<VideoLessonDto> reorderLessons(Long courseId, ReorderRequest request, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);

        if (request.getLessonPositions() == null || request.getLessonPositions().isEmpty()) {
            throw new ValidationException("Lesson positions list must not be empty");
        }

        for (ReorderRequest.LessonPosition position : request.getLessonPositions()) {
            VideoLesson lesson = getLessonEntity(courseId, position.getLessonId());
            lesson.setOrderPosition(position.getNewPosition());
            videoLessonRepository.save(lesson);
        }

        logger.info("Reordered {} lessons for courseId={}", request.getLessonPositions().size(), courseId);

        List<VideoLesson> reordered = videoLessonRepository.findByCourseIdOrderByOrderPositionAsc(courseId);
        return reordered.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public VideoLessonDto uploadVideo(Long courseId, Long lessonId, MultipartFile file, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);

        VideoLesson lesson = getLessonEntity(courseId, lessonId);

        try {
            VideoUploadResult result = videoProviderService.uploadVideo(file);

            lesson.setVideoUrl(result.getUrl());
            lesson.setVideoProviderId(result.getProviderId());
            lesson.setDurationSeconds(result.getDurationSeconds());

            VideoLesson saved = videoLessonRepository.save(lesson);
            logger.info("Video uploaded for lesson: id={}, providerId={}", lessonId, result.getProviderId());

            return toDto(saved);
        } catch (VideoProviderException e) {
            // On upload error: retain lesson in DRAFT state
            logger.error("Video upload failed for lesson: id={}, error={}", lessonId, e.getMessage());
            lesson.setStatus(LessonStatus.DRAFT);
            videoLessonRepository.save(lesson);
            throw new ValidationException("Video upload failed: " + e.getMessage());
        }
    }

    /**
     * Retrieves the course and verifies the teacher owns it.
     */
    private Course getCourseAndVerifyOwnership(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You do not own this course");
        }

        return course;
    }

    /**
     * Retrieves a lesson entity and verifies it belongs to the specified course.
     */
    private VideoLesson getLessonEntity(Long courseId, Long lessonId) {
        VideoLesson lesson = videoLessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found with id: " + lessonId));

        if (!lesson.getCourse().getId().equals(courseId)) {
            throw new ResourceNotFoundException("Lesson not found in course with id: " + courseId);
        }

        return lesson;
    }

    /**
     * Converts a VideoLesson entity to a VideoLessonDto.
     */
    private VideoLessonDto toDto(VideoLesson lesson) {
        return new VideoLessonDto(
                lesson.getId(),
                lesson.getCourse().getId(),
                lesson.getTitle(),
                lesson.getDescription(),
                lesson.getVideoUrl(),
                lesson.getDurationSeconds(),
                lesson.getOrderPosition(),
                lesson.getStatus(),
                lesson.getCreatedAt()
        );
    }
}
