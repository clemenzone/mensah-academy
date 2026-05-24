package com.mensahacademy.controller;

import com.mensahacademy.dto.CourseProgressDto;
import com.mensahacademy.dto.GradesSummaryDto;
import com.mensahacademy.dto.VideoWatchedRequest;
import com.mensahacademy.service.ProgressService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for student progress tracking endpoints.
 * All endpoints require authentication as a Student_Parent.
 */
@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    /**
     * Gets progress summary for all enrolled courses (dashboard view).
     * Returns a list of CourseProgressDto with completion percentages.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<List<CourseProgressDto>> getDashboardProgress(Authentication authentication) {
        Long userId = getUserId(authentication);
        List<CourseProgressDto> progress = progressService.getDashboardProgress(userId);
        return ResponseEntity.ok(progress);
    }

    /**
     * Gets detailed progress for a specific course.
     */
    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseProgressDto> getCourseProgress(@PathVariable Long courseId,
                                                               Authentication authentication) {
        Long userId = getUserId(authentication);
        CourseProgressDto progress = progressService.getCourseProgress(userId, courseId);
        return ResponseEntity.ok(progress);
    }

    /**
     * Reports video watch progress.
     * Marks the video lesson as completed if watchPercentage >= 90%.
     */
    @PostMapping("/video-watched")
    public ResponseEntity<Void> reportVideoWatched(@Valid @RequestBody VideoWatchedRequest request,
                                                    Authentication authentication) {
        Long userId = getUserId(authentication);
        progressService.markVideoWatched(userId, request.getCourseId(),
                request.getLessonId(), request.getWatchPercentage());
        return ResponseEntity.ok().build();
    }

    /**
     * Gets grades summary for a specific course.
     * Returns assignment scores and quiz scores.
     */
    @GetMapping("/grades/{courseId}")
    public ResponseEntity<GradesSummaryDto> getGradesSummary(@PathVariable Long courseId,
                                                              Authentication authentication) {
        Long userId = getUserId(authentication);
        GradesSummaryDto grades = progressService.getGradesSummary(userId, courseId);
        return ResponseEntity.ok(grades);
    }

    private Long getUserId(Authentication authentication) {
        return (Long) authentication.getCredentials();
    }
}
