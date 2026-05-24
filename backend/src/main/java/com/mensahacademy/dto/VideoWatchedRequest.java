package com.mensahacademy.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for reporting video watch progress.
 */
public class VideoWatchedRequest {

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Lesson ID is required")
    private Long lessonId;

    @NotNull(message = "Watch percentage is required")
    @Min(value = 0, message = "Watch percentage must be at least 0")
    @Max(value = 100, message = "Watch percentage must be at most 100")
    private Double watchPercentage;

    public VideoWatchedRequest() {
    }

    public VideoWatchedRequest(Long courseId, Long lessonId, Double watchPercentage) {
        this.courseId = courseId;
        this.lessonId = lessonId;
        this.watchPercentage = watchPercentage;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getLessonId() {
        return lessonId;
    }

    public void setLessonId(Long lessonId) {
        this.lessonId = lessonId;
    }

    public Double getWatchPercentage() {
        return watchPercentage;
    }

    public void setWatchPercentage(Double watchPercentage) {
        this.watchPercentage = watchPercentage;
    }
}
