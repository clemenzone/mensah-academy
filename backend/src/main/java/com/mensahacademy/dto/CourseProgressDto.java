package com.mensahacademy.dto;

/**
 * DTO representing progress for a single course.
 * Used in both dashboard (all courses) and detailed course progress views.
 */
public class CourseProgressDto {

    private Long courseId;
    private String courseTitle;
    private double completionPercentage;
    private int completedItems;
    private int totalItems;

    public CourseProgressDto() {
    }

    public CourseProgressDto(Long courseId, String courseTitle, double completionPercentage,
                             int completedItems, int totalItems) {
        this.courseId = courseId;
        this.courseTitle = courseTitle;
        this.completionPercentage = completionPercentage;
        this.completedItems = completedItems;
        this.totalItems = totalItems;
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

    public double getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(double completionPercentage) {
        this.completionPercentage = completionPercentage;
    }

    public int getCompletedItems() {
        return completedItems;
    }

    public void setCompletedItems(int completedItems) {
        this.completedItems = completedItems;
    }

    public int getTotalItems() {
        return totalItems;
    }

    public void setTotalItems(int totalItems) {
        this.totalItems = totalItems;
    }
}
