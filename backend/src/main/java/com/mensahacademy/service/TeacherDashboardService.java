package com.mensahacademy.service;

import com.mensahacademy.dto.CourseAnalyticsDto;
import com.mensahacademy.dto.CourseStatsDto;
import com.mensahacademy.dto.PendingSubmissionDto;
import com.mensahacademy.dto.TeacherDashboardDto;

import java.util.List;

/**
 * Service interface for teacher dashboard operations.
 */
public interface TeacherDashboardService {

    /**
     * Gets the dashboard summary for a teacher, including all their courses
     * with aggregate counts of enrolled students, pending submissions, and pending quiz reviews.
     *
     * @param teacherId the ID of the authenticated teacher
     * @return the dashboard summary DTO
     */
    TeacherDashboardDto getDashboardSummary(Long teacherId);

    /**
     * Gets detailed statistics for a single course owned by the teacher.
     *
     * @param courseId the ID of the course
     * @param teacherId the ID of the authenticated teacher
     * @return the course statistics DTO
     */
    CourseStatsDto getCourseStats(Long courseId, Long teacherId);

    /**
     * Gets all pending assignment submissions across the teacher's courses,
     * sorted by submission date ascending (oldest first).
     *
     * @param teacherId the ID of the authenticated teacher
     * @return list of pending submission DTOs sorted by submittedAt ascending
     */
    List<PendingSubmissionDto> getPendingSubmissions(Long teacherId);

    /**
     * Gets analytics for a specific course including average quiz scores
     * and assignment completion rates.
     *
     * @param courseId the ID of the course
     * @param teacherId the ID of the authenticated teacher
     * @return the course analytics DTO
     */
    CourseAnalyticsDto getCourseAnalytics(Long courseId, Long teacherId);
}
