package com.mensahacademy.dto;

import java.util.List;

/**
 * DTO for course analytics showing average quiz scores and assignment completion rates.
 */
public class CourseAnalyticsDto {

    private Long courseId;
    private String courseTitle;
    private double averageQuizScore;
    private double assignmentCompletionRate;
    private long totalQuizAttempts;
    private long totalAssignmentSubmissions;
    private long gradedSubmissions;
    private List<QuizAnalyticsItem> quizAnalytics;

    public CourseAnalyticsDto() {
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public double getAverageQuizScore() {
        return averageQuizScore;
    }

    public void setAverageQuizScore(double averageQuizScore) {
        this.averageQuizScore = averageQuizScore;
    }

    public double getAssignmentCompletionRate() {
        return assignmentCompletionRate;
    }

    public void setAssignmentCompletionRate(double assignmentCompletionRate) {
        this.assignmentCompletionRate = assignmentCompletionRate;
    }

    public long getTotalQuizAttempts() {
        return totalQuizAttempts;
    }

    public void setTotalQuizAttempts(long totalQuizAttempts) {
        this.totalQuizAttempts = totalQuizAttempts;
    }

    public long getTotalAssignmentSubmissions() {
        return totalAssignmentSubmissions;
    }

    public void setTotalAssignmentSubmissions(long totalAssignmentSubmissions) {
        this.totalAssignmentSubmissions = totalAssignmentSubmissions;
    }

    public long getGradedSubmissions() {
        return gradedSubmissions;
    }

    public void setGradedSubmissions(long gradedSubmissions) {
        this.gradedSubmissions = gradedSubmissions;
    }

    public List<QuizAnalyticsItem> getQuizAnalytics() {
        return quizAnalytics;
    }

    public void setQuizAnalytics(List<QuizAnalyticsItem> quizAnalytics) {
        this.quizAnalytics = quizAnalytics;
    }

    /**
     * Inner class representing analytics for a single quiz.
     */
    public static class QuizAnalyticsItem {
        private Long quizId;
        private String quizTitle;
        private Double averageScore;
        private long attemptCount;

        public QuizAnalyticsItem() {
        }

        public Long getQuizId() {
            return quizId;
        }

        public void setQuizId(Long quizId) {
            this.quizId = quizId;
        }

        public String getQuizTitle() {
            return quizTitle;
        }

        public void setQuizTitle(String quizTitle) {
            this.quizTitle = quizTitle;
        }

        public Double getAverageScore() {
            return averageScore;
        }

        public void setAverageScore(Double averageScore) {
            this.averageScore = averageScore;
        }

        public long getAttemptCount() {
            return attemptCount;
        }

        public void setAttemptCount(long attemptCount) {
            this.attemptCount = attemptCount;
        }
    }
}
