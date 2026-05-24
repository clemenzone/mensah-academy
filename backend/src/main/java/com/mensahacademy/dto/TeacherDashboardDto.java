package com.mensahacademy.dto;

import java.util.List;

/**
 * DTO for the teacher dashboard summary, containing a list of courses
 * with aggregate counts for enrolled students, pending submissions, and pending quiz reviews.
 */
public class TeacherDashboardDto {

    private List<CourseStatsDto> courses;
    private long totalEnrolledStudents;
    private long totalPendingSubmissions;
    private long totalPendingQuizReviews;

    public TeacherDashboardDto() {
    }

    public List<CourseStatsDto> getCourses() {
        return courses;
    }

    public void setCourses(List<CourseStatsDto> courses) {
        this.courses = courses;
    }

    public long getTotalEnrolledStudents() {
        return totalEnrolledStudents;
    }

    public void setTotalEnrolledStudents(long totalEnrolledStudents) {
        this.totalEnrolledStudents = totalEnrolledStudents;
    }

    public long getTotalPendingSubmissions() {
        return totalPendingSubmissions;
    }

    public void setTotalPendingSubmissions(long totalPendingSubmissions) {
        this.totalPendingSubmissions = totalPendingSubmissions;
    }

    public long getTotalPendingQuizReviews() {
        return totalPendingQuizReviews;
    }

    public void setTotalPendingQuizReviews(long totalPendingQuizReviews) {
        this.totalPendingQuizReviews = totalPendingQuizReviews;
    }
}
