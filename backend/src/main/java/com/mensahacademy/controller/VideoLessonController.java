package com.mensahacademy.controller;

import com.mensahacademy.dto.*;
import com.mensahacademy.service.ContentAccessService;
import com.mensahacademy.service.VideoLessonService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * REST controller for video lesson management endpoints.
 * All write operations verify teacher ownership of the course.
 * Individual lesson access (with video URL) requires enrollment or teacher ownership.
 */
@RestController
@RequestMapping("/api/courses/{courseId}/lessons")
public class VideoLessonController {

    private final VideoLessonService videoLessonService;
    private final ContentAccessService contentAccessService;

    public VideoLessonController(VideoLessonService videoLessonService,
                                 ContentAccessService contentAccessService) {
        this.videoLessonService = videoLessonService;
        this.contentAccessService = contentAccessService;
    }

    /**
     * Lists lessons for a course. Returns lesson titles and metadata
     * without gating — allows browsing course structure before enrollment.
     */
    @GetMapping
    public ResponseEntity<List<VideoLessonDto>> getLessonsForCourse(@PathVariable Long courseId) {
        List<VideoLessonDto> lessons = videoLessonService.getLessonsForCourse(courseId);
        return ResponseEntity.ok(lessons);
    }

    /**
     * Gets a single lesson with full details including video URL.
     * Requires the user to be enrolled in the course or be the course teacher.
     * Returns 403 if the user is not enrolled and not the teacher.
     */
    @GetMapping("/{lessonId}")
    public ResponseEntity<VideoLessonDto> getLesson(@PathVariable Long courseId,
                                                    @PathVariable Long lessonId,
                                                    Authentication authentication) {
        Long userId = getUserId(authentication);
        contentAccessService.verifyContentAccess(userId, courseId);

        VideoLessonDto lesson = videoLessonService.getLesson(courseId, lessonId);
        return ResponseEntity.ok(lesson);
    }

    @PostMapping
    public ResponseEntity<VideoLessonDto> createLesson(@PathVariable Long courseId,
                                                       @Valid @RequestBody CreateLessonRequest request,
                                                       Authentication authentication) {
        Long teacherId = getUserId(authentication);
        VideoLessonDto lesson = videoLessonService.createLesson(courseId, request, teacherId);
        return ResponseEntity.status(HttpStatus.CREATED).body(lesson);
    }

    @PutMapping("/{lessonId}")
    public ResponseEntity<VideoLessonDto> updateLesson(@PathVariable Long courseId,
                                                       @PathVariable Long lessonId,
                                                       @Valid @RequestBody UpdateLessonRequest request,
                                                       Authentication authentication) {
        Long teacherId = getUserId(authentication);
        VideoLessonDto lesson = videoLessonService.updateLesson(courseId, lessonId, request, teacherId);
        return ResponseEntity.ok(lesson);
    }

    @DeleteMapping("/{lessonId}")
    public ResponseEntity<Void> deleteLesson(@PathVariable Long courseId,
                                             @PathVariable Long lessonId,
                                             Authentication authentication) {
        Long teacherId = getUserId(authentication);
        videoLessonService.deleteLesson(courseId, lessonId, teacherId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{lessonId}/upload")
    public ResponseEntity<VideoLessonDto> uploadVideo(@PathVariable Long courseId,
                                                      @PathVariable Long lessonId,
                                                      @RequestParam("file") MultipartFile file,
                                                      Authentication authentication) {
        Long teacherId = getUserId(authentication);
        VideoLessonDto lesson = videoLessonService.uploadVideo(courseId, lessonId, file, teacherId);
        return ResponseEntity.ok(lesson);
    }

    @PutMapping("/reorder")
    public ResponseEntity<List<VideoLessonDto>> reorderLessons(@PathVariable Long courseId,
                                                               @Valid @RequestBody ReorderRequest request,
                                                               Authentication authentication) {
        Long teacherId = getUserId(authentication);
        List<VideoLessonDto> lessons = videoLessonService.reorderLessons(courseId, request, teacherId);
        return ResponseEntity.ok(lessons);
    }

    /**
     * Extracts the user ID from the authentication context.
     * The JwtAuthenticationFilter stores the userId as the credentials.
     */
    private Long getUserId(Authentication authentication) {
        return (Long) authentication.getCredentials();
    }
}
