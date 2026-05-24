package com.mensahacademy.service;

import com.mensahacademy.dto.*;

import java.util.List;

/**
 * Service interface for video lesson management operations.
 */
public interface VideoLessonService {

    /**
     * Creates a new video lesson within a course.
     *
     * @param courseId the course to add the lesson to
     * @param request the lesson creation details
     * @param teacherId the authenticated teacher's ID (for ownership verification)
     * @return the created lesson as a DTO
     */
    VideoLessonDto createLesson(Long courseId, CreateLessonRequest request, Long teacherId);

    /**
     * Updates an existing video lesson.
     *
     * @param courseId the course the lesson belongs to
     * @param lessonId the lesson to update
     * @param request the update details
     * @param teacherId the authenticated teacher's ID (for ownership verification)
     * @return the updated lesson as a DTO
     */
    VideoLessonDto updateLesson(Long courseId, Long lessonId, UpdateLessonRequest request, Long teacherId);

    /**
     * Deletes a video lesson and its associated video from the provider.
     *
     * @param courseId the course the lesson belongs to
     * @param lessonId the lesson to delete
     * @param teacherId the authenticated teacher's ID (for ownership verification)
     */
    void deleteLesson(Long courseId, Long lessonId, Long teacherId);

    /**
     * Retrieves a single video lesson by ID.
     *
     * @param courseId the course the lesson belongs to
     * @param lessonId the lesson to retrieve
     * @return the lesson as a DTO
     */
    VideoLessonDto getLesson(Long courseId, Long lessonId);

    /**
     * Retrieves all lessons for a course, ordered by position.
     *
     * @param courseId the course to get lessons for
     * @return list of lessons ordered by orderPosition
     */
    List<VideoLessonDto> getLessonsForCourse(Long courseId);

    /**
     * Reorders lessons within a course.
     *
     * @param courseId the course containing the lessons
     * @param request the reorder request with new positions
     * @param teacherId the authenticated teacher's ID (for ownership verification)
     * @return the reordered lessons
     */
    List<VideoLessonDto> reorderLessons(Long courseId, ReorderRequest request, Long teacherId);

    /**
     * Uploads a video file and creates/updates a lesson with the video data.
     *
     * @param courseId the course to upload the video for
     * @param lessonId the lesson to attach the video to
     * @param file the video file
     * @param teacherId the authenticated teacher's ID (for ownership verification)
     * @return the updated lesson with video information
     */
    VideoLessonDto uploadVideo(Long courseId, Long lessonId, org.springframework.web.multipart.MultipartFile file, Long teacherId);
}
