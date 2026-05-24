package com.mensahacademy.dto;

import com.mensahacademy.entity.CourseStatus;

/**
 * DTO for detailed statistics of a single course on the teacher dashboard.
 */
public class CourseStatsDto {

    private Long courseId;
    private String courseTitle;
    private String category;
    private CourseStatus status;
    private long enrolledStudents;
    private long pendingSubmissions;
    private long pendingQuizReviews;
    private long totalAssignments;
    private long totalQuizzes;
    private long totalLessons;

    public CourseStatsDto() {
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

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public CourseStatus getStatus() {
        return status;
    }

    public void setStatus(CourseStatus status) {
        this.status = status;
    }

    public long getEnrolledStudents() {
        return enrolledStudents;
    }

    public void setEnrolledStudents(long enrolledStudents) {
        this.enrolledStudents = enrolledStudents;
    }

    public long getPendingSubmissions() {
        return pendingSubmissions;
    }

    public void setPendingSubmissions(long pendingSubmissions) {
        this.pendingSubmissions = pendingSubmissions;
    }

    public long getPendingQuizReviews() {
        return pendingQuizReviews;
    }

    public void setPendingQuizReviews(long pendingQuizReviews) {
        this.pendingQuizReviews = pendingQuizReviews;
    }

    public long getTotalAssignments() {
        return totalAssignments;
    }

    public void setTotalAssignments(long totalAssignments) {
        this.totalAssignments = totalAssignments;
    }

    public long getTotalQuizzes() {
        return totalQuizzes;
    }

    public void setTotalQuizzes(long totalQuizzes) {
        this.totalQuizzes = totalQuizzes;
    }

    public long getTotalLessons() {
        return totalLessons;
    }

    public void setTotalLessons(long totalLessons) {
        this.totalLessons = totalLessons;
    }
}
