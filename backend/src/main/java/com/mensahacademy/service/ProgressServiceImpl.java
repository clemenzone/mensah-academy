package com.mensahacademy.service;

import com.mensahacademy.dto.CourseProgressDto;
import com.mensahacademy.dto.GradesSummaryDto;
import com.mensahacademy.entity.*;
import com.mensahacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Implementation of ProgressService.
 * Handles video watch tracking, progress calculation, and grades summary.
 */
@Service
@Transactional
public class ProgressServiceImpl implements ProgressService {

    private static final double VIDEO_COMPLETION_THRESHOLD = 90.0;

    private final ProgressRecordRepository progressRecordRepository;
    private final VideoLessonRepository videoLessonRepository;
    private final AssignmentRepository assignmentRepository;
    private final QuizRepository quizRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public ProgressServiceImpl(ProgressRecordRepository progressRecordRepository,
                               VideoLessonRepository videoLessonRepository,
                               AssignmentRepository assignmentRepository,
                               QuizRepository quizRepository,
                               AssignmentSubmissionRepository assignmentSubmissionRepository,
                               QuizAttemptRepository quizAttemptRepository,
                               EnrollmentRepository enrollmentRepository,
                               CourseRepository courseRepository,
                               UserRepository userRepository) {
        this.progressRecordRepository = progressRecordRepository;
        this.videoLessonRepository = videoLessonRepository;
        this.assignmentRepository = assignmentRepository;
        this.quizRepository = quizRepository;
        this.assignmentSubmissionRepository = assignmentSubmissionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void markVideoWatched(Long userId, Long courseId, Long lessonId, double watchPercentage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Optional<ProgressRecord> existingRecord = progressRecordRepository
                .findByUserIdAndCourseIdAndVideoLessonId(userId, courseId, lessonId);

        ProgressRecord record;
        if (existingRecord.isPresent()) {
            record = existingRecord.get();
            // Only update if new percentage is higher
            if (watchPercentage > (record.getWatchPercentage() != null ? record.getWatchPercentage() : 0)) {
                record.setWatchPercentage(watchPercentage);
            }
        } else {
            record = new ProgressRecord();
            record.setUser(user);
            record.setCourse(course);
            record.setVideoLessonId(lessonId);
            record.setItemType(ProgressItemType.VIDEO_LESSON);
            record.setWatchPercentage(watchPercentage);
        }

        // Mark as completed if watch percentage >= 90%
        if (watchPercentage >= VIDEO_COMPLETION_THRESHOLD && !record.isCompleted()) {
            record.setCompleted(true);
            record.setCompletedAt(LocalDateTime.now());
        }

        progressRecordRepository.save(record);
    }

    @Override
    public void updateProgressOnAssignmentSubmission(Long userId, Long courseId, Long assignmentId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Optional<ProgressRecord> existingRecord = progressRecordRepository
                .findByUserIdAndCourseIdAndAssignmentId(userId, courseId, assignmentId);

        if (existingRecord.isEmpty()) {
            ProgressRecord record = new ProgressRecord();
            record.setUser(user);
            record.setCourse(course);
            record.setAssignmentId(assignmentId);
            record.setItemType(ProgressItemType.ASSIGNMENT);
            record.setCompleted(true);
            record.setCompletedAt(LocalDateTime.now());
            progressRecordRepository.save(record);
        }
    }

    @Override
    public void updateProgressOnQuizCompletion(Long userId, Long courseId, Long quizId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Optional<ProgressRecord> existingRecord = progressRecordRepository
                .findByUserIdAndCourseIdAndQuizId(userId, courseId, quizId);

        if (existingRecord.isEmpty()) {
            ProgressRecord record = new ProgressRecord();
            record.setUser(user);
            record.setCourse(course);
            record.setQuizId(quizId);
            record.setItemType(ProgressItemType.QUIZ);
            record.setCompleted(true);
            record.setCompletedAt(LocalDateTime.now());
            progressRecordRepository.save(record);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public double calculateCompletionPercentage(Long userId, Long courseId) {
        long totalLessons = videoLessonRepository.countByCourseId(courseId);
        long totalAssignments = assignmentRepository.countByCourseId(courseId);
        long totalQuizzes = quizRepository.countByCourseId(courseId);
        long totalItems = totalLessons + totalAssignments + totalQuizzes;

        if (totalItems == 0) {
            return 0.0;
        }

        long completedLessons = progressRecordRepository
                .countByUserIdAndCourseIdAndItemTypeAndCompleted(userId, courseId, ProgressItemType.VIDEO_LESSON, true);
        long submittedAssignments = assignmentSubmissionRepository
                .countByStudentIdAndCourseId(userId, courseId);
        long completedQuizzes = quizAttemptRepository
                .countByStudentIdAndCourseId(userId, courseId);

        long completedItems = completedLessons + submittedAssignments + completedQuizzes;
        return (double) completedItems / totalItems * 100.0;
    }

    @Override
    @Transactional(readOnly = true)
    public CourseProgressDto getCourseProgress(Long userId, Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        long totalLessons = videoLessonRepository.countByCourseId(courseId);
        long totalAssignments = assignmentRepository.countByCourseId(courseId);
        long totalQuizzes = quizRepository.countByCourseId(courseId);
        int totalItems = (int) (totalLessons + totalAssignments + totalQuizzes);

        long completedLessons = progressRecordRepository
                .countByUserIdAndCourseIdAndItemTypeAndCompleted(userId, courseId, ProgressItemType.VIDEO_LESSON, true);
        long submittedAssignments = assignmentSubmissionRepository
                .countByStudentIdAndCourseId(userId, courseId);
        long completedQuizzes = quizAttemptRepository
                .countByStudentIdAndCourseId(userId, courseId);

        int completedItems = (int) (completedLessons + submittedAssignments + completedQuizzes);
        double percentage = totalItems == 0 ? 0.0 : (double) completedItems / totalItems * 100.0;

        return new CourseProgressDto(
                course.getId(),
                course.getTitle(),
                percentage,
                completedItems,
                totalItems
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseProgressDto> getDashboardProgress(Long userId) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserId(userId);

        return enrollments.stream()
                .map(enrollment -> getCourseProgress(userId, enrollment.getCourse().getId()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public GradesSummaryDto getGradesSummary(Long userId, Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Get assignment grades
        List<AssignmentSubmission> submissions = assignmentSubmissionRepository
                .findByStudentIdAndCourseId(userId, courseId);

        List<GradesSummaryDto.AssignmentGradeDto> assignmentGrades = submissions.stream()
                .map(sub -> new GradesSummaryDto.AssignmentGradeDto(
                        sub.getAssignment().getId(),
                        sub.getAssignment().getTitle(),
                        sub.getScore(),
                        sub.getAssignment().getMaxScore(),
                        sub.getStatus() != null ? sub.getStatus().name() : null
                ))
                .collect(Collectors.toList());

        // Get quiz grades
        List<QuizAttempt> attempts = quizAttemptRepository
                .findByStudentIdAndCourseId(userId, courseId);

        List<GradesSummaryDto.QuizGradeDto> quizGrades = attempts.stream()
                .map(attempt -> new GradesSummaryDto.QuizGradeDto(
                        attempt.getQuiz().getId(),
                        attempt.getQuiz().getTitle(),
                        attempt.getTotalScore(),
                        attempt.getQuiz().getPassingScore(),
                        attempt.isPassed(),
                        attempt.getStatus() != null ? attempt.getStatus().name() : null
                ))
                .collect(Collectors.toList());

        return new GradesSummaryDto(course.getId(), course.getTitle(), assignmentGrades, quizGrades);
    }
}
