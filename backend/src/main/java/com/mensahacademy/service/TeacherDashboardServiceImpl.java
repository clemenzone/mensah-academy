package com.mensahacademy.service;

import com.mensahacademy.dto.CourseAnalyticsDto;
import com.mensahacademy.dto.CourseStatsDto;
import com.mensahacademy.dto.PendingSubmissionDto;
import com.mensahacademy.dto.TeacherDashboardDto;
import com.mensahacademy.entity.*;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of TeacherDashboardService providing dashboard summary,
 * course statistics, pending submissions, and course analytics.
 */
@Service
@Transactional(readOnly = true)
public class TeacherDashboardServiceImpl implements TeacherDashboardService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final AssignmentRepository assignmentRepository;
    private final QuizRepository quizRepository;
    private final VideoLessonRepository videoLessonRepository;

    public TeacherDashboardServiceImpl(CourseRepository courseRepository,
                                       EnrollmentRepository enrollmentRepository,
                                       AssignmentSubmissionRepository assignmentSubmissionRepository,
                                       QuizAttemptRepository quizAttemptRepository,
                                       AssignmentRepository assignmentRepository,
                                       QuizRepository quizRepository,
                                       VideoLessonRepository videoLessonRepository) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.assignmentSubmissionRepository = assignmentSubmissionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.assignmentRepository = assignmentRepository;
        this.quizRepository = quizRepository;
        this.videoLessonRepository = videoLessonRepository;
    }

    @Override
    public TeacherDashboardDto getDashboardSummary(Long teacherId) {
        List<Course> courses = courseRepository.findByTeacherId(teacherId);

        List<CourseStatsDto> courseStatsList = new ArrayList<>();
        long totalEnrolled = 0;
        long totalPendingSubs = 0;
        long totalPendingQuiz = 0;

        for (Course course : courses) {
            CourseStatsDto stats = buildCourseStats(course);
            courseStatsList.add(stats);
            totalEnrolled += stats.getEnrolledStudents();
            totalPendingSubs += stats.getPendingSubmissions();
            totalPendingQuiz += stats.getPendingQuizReviews();
        }

        TeacherDashboardDto dashboard = new TeacherDashboardDto();
        dashboard.setCourses(courseStatsList);
        dashboard.setTotalEnrolledStudents(totalEnrolled);
        dashboard.setTotalPendingSubmissions(totalPendingSubs);
        dashboard.setTotalPendingQuizReviews(totalPendingQuiz);

        return dashboard;
    }

    @Override
    public CourseStatsDto getCourseStats(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        return buildCourseStats(course);
    }

    @Override
    public List<PendingSubmissionDto> getPendingSubmissions(Long teacherId) {
        List<AssignmentSubmission> pendingSubmissions =
                assignmentSubmissionRepository.findByTeacherIdAndStatus(teacherId, SubmissionStatus.PENDING_REVIEW);

        return pendingSubmissions.stream()
                .map(PendingSubmissionDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public CourseAnalyticsDto getCourseAnalytics(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        CourseAnalyticsDto analytics = new CourseAnalyticsDto();
        analytics.setCourseId(course.getId());
        analytics.setCourseTitle(course.getTitle());

        // Calculate quiz analytics
        List<Quiz> quizzes = quizRepository.findByCourseId(courseId);
        List<CourseAnalyticsDto.QuizAnalyticsItem> quizAnalyticsList = new ArrayList<>();
        double totalQuizScoreSum = 0;
        long totalQuizAttemptCount = 0;

        for (Quiz quiz : quizzes) {
            CourseAnalyticsDto.QuizAnalyticsItem item = new CourseAnalyticsDto.QuizAnalyticsItem();
            item.setQuizId(quiz.getId());
            item.setQuizTitle(quiz.getTitle());

            Double avgScore = quizAttemptRepository.findAverageScoreByQuizId(quiz.getId());
            item.setAverageScore(avgScore);

            long attemptCount = quizAttemptRepository.countByQuizId(quiz.getId());
            item.setAttemptCount(attemptCount);

            quizAnalyticsList.add(item);

            if (avgScore != null && attemptCount > 0) {
                totalQuizScoreSum += avgScore * attemptCount;
                totalQuizAttemptCount += attemptCount;
            }
        }

        analytics.setQuizAnalytics(quizAnalyticsList);
        analytics.setTotalQuizAttempts(totalQuizAttemptCount);
        analytics.setAverageQuizScore(totalQuizAttemptCount > 0
                ? totalQuizScoreSum / totalQuizAttemptCount : 0.0);

        // Calculate assignment completion rate
        long totalSubmissions = assignmentSubmissionRepository.countByCourseId(courseId);
        long gradedSubmissions = assignmentSubmissionRepository.countByCourseIdAndStatus(
                courseId, SubmissionStatus.GRADED);

        analytics.setTotalAssignmentSubmissions(totalSubmissions);
        analytics.setGradedSubmissions(gradedSubmissions);

        // Completion rate: ratio of graded submissions to total submissions
        analytics.setAssignmentCompletionRate(totalSubmissions > 0
                ? (double) gradedSubmissions / totalSubmissions * 100.0 : 0.0);

        return analytics;
    }

    /**
     * Builds a CourseStatsDto for a given course with aggregate counts.
     */
    private CourseStatsDto buildCourseStats(Course course) {
        Long courseId = course.getId();

        CourseStatsDto stats = new CourseStatsDto();
        stats.setCourseId(courseId);
        stats.setCourseTitle(course.getTitle());
        stats.setCategory(course.getCategory());
        stats.setStatus(course.getStatus());
        stats.setEnrolledStudents(enrollmentRepository.countByCourseId(courseId));
        stats.setPendingSubmissions(assignmentSubmissionRepository.countByCourseIdAndStatus(
                courseId, SubmissionStatus.PENDING_REVIEW));
        stats.setPendingQuizReviews(quizAttemptRepository.countByCourseIdAndStatus(
                courseId, AttemptStatus.PENDING_REVIEW));
        stats.setTotalAssignments(assignmentRepository.countByCourseId(courseId));
        stats.setTotalQuizzes(quizRepository.countByCourseId(courseId));
        stats.setTotalLessons(videoLessonRepository.countByCourseId(courseId));

        return stats;
    }
}
