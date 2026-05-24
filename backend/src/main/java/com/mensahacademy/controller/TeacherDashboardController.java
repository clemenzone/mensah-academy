package com.mensahacademy.controller;

import com.mensahacademy.dto.CourseAnalyticsDto;
import com.mensahacademy.dto.CourseStatsDto;
import com.mensahacademy.dto.PendingSubmissionDto;
import com.mensahacademy.dto.TeacherDashboardDto;
import com.mensahacademy.service.TeacherDashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for teacher dashboard endpoints.
 * All endpoints are restricted to TEACHER role via SecurityConfig.
 */
@RestController
@RequestMapping("/api/teacher")
public class TeacherDashboardController {

    private final TeacherDashboardService teacherDashboardService;

    public TeacherDashboardController(TeacherDashboardService teacherDashboardService) {
        this.teacherDashboardService = teacherDashboardService;
    }

    /**
     * Get the teacher dashboard summary with all courses and aggregate counts.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<TeacherDashboardDto> getDashboard() {
        Long teacherId = getAuthenticatedUserId();
        TeacherDashboardDto dashboard = teacherDashboardService.getDashboardSummary(teacherId);
        return ResponseEntity.ok(dashboard);
    }

    /**
     * Get detailed statistics for a specific course owned by the teacher.
     */
    @GetMapping("/courses/{id}/stats")
    public ResponseEntity<CourseStatsDto> getCourseStats(@PathVariable Long id) {
        Long teacherId = getAuthenticatedUserId();
        CourseStatsDto stats = teacherDashboardService.getCourseStats(id, teacherId);
        return ResponseEntity.ok(stats);
    }

    /**
     * Get all pending assignment submissions across the teacher's courses,
     * sorted by submission date ascending.
     */
    @GetMapping("/pending-submissions")
    public ResponseEntity<List<PendingSubmissionDto>> getPendingSubmissions() {
        Long teacherId = getAuthenticatedUserId();
        List<PendingSubmissionDto> submissions = teacherDashboardService.getPendingSubmissions(teacherId);
        return ResponseEntity.ok(submissions);
    }

    /**
     * Get analytics for a specific course including average quiz scores
     * and assignment completion rates.
     */
    @GetMapping("/courses/{id}/analytics")
    public ResponseEntity<CourseAnalyticsDto> getCourseAnalytics(@PathVariable Long id) {
        Long teacherId = getAuthenticatedUserId();
        CourseAnalyticsDto analytics = teacherDashboardService.getCourseAnalytics(id, teacherId);
        return ResponseEntity.ok(analytics);
    }

    /**
     * Extracts the authenticated user's ID from the SecurityContext.
     */
    private Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (Long) authentication.getCredentials();
    }
}
