package com.mensahacademy.service;

import com.mensahacademy.dto.CourseProgressDto;
import com.mensahacademy.dto.GradesSummaryDto;

import java.util.List;

/**
 * Service interface for student progress tracking.
 * Handles video watch completion, progress calculation, and dashboard data.
 */
public interface ProgressService {

    /**
     * Marks a video lesson as watched. If watchPercentage >= 90%, marks as completed.
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @param lessonId the video lesson ID
     * @param watchPercentage the percentage of the video watched (0-100)
     */
    void markVideoWatched(Long userId, Long courseId, Long lessonId, double watchPercentage);

    /**
     * Updates progress records when a student submits an assignment.
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @param assignmentId the assignment ID
     */
    void updateProgressOnAssignmentSubmission(Long userId, Long courseId, Long assignmentId);

    /**
     * Updates progress records when a student completes a quiz.
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @param quizId the quiz ID
     */
    void updateProgressOnQuizCompletion(Long userId, Long courseId, Long quizId);

    /**
     * Calculates the completion percentage for a user in a specific course.
     * Formula: (completedLessons + submittedAssignments + completedQuizzes) / totalItems × 100
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @return the completion percentage (0-100)
     */
    double calculateCompletionPercentage(Long userId, Long courseId);

    /**
     * Gets detailed progress for a specific course.
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @return course progress details
     */
    CourseProgressDto getCourseProgress(Long userId, Long courseId);

    /**
     * Gets progress summary for all enrolled courses (dashboard view).
     *
     * @param userId the student's user ID
     * @return list of progress for each enrolled course
     */
    List<CourseProgressDto> getDashboardProgress(Long userId);

    /**
     * Gets grades summary for a specific course.
     *
     * @param userId the student's user ID
     * @param courseId the course ID
     * @return grades summary with assignment and quiz scores
     */
    GradesSummaryDto getGradesSummary(Long userId, Long courseId);
}
