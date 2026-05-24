package com.mensahacademy.dto;

import com.mensahacademy.entity.LessonStatus;

import java.time.LocalDateTime;

/**
 * DTO for returning video lesson data to clients.
 */
public class VideoLessonDto {

    private Long id;
    private Long courseId;
    private String title;
    private String description;
    private String videoUrl;
    private Long durationSeconds;
    private Integer orderPosition;
    private LessonStatus status;
    private LocalDateTime createdAt;

    public VideoLessonDto() {
    }

    public VideoLessonDto(Long id, Long courseId, String title, String description,
                          String videoUrl, Long durationSeconds, Integer orderPosition,
                          LessonStatus status, LocalDateTime createdAt) {
        this.id = id;
        this.courseId = courseId;
        this.title = title;
        this.description = description;
        this.videoUrl = videoUrl;
        this.durationSeconds = durationSeconds;
        this.orderPosition = orderPosition;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public Long getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Long durationSeconds) {
        this.durationSeconds = durationSeconds;
    }

    public Integer getOrderPosition() {
        return orderPosition;
    }

    public void setOrderPosition(Integer orderPosition) {
        this.orderPosition = orderPosition;
    }

    public LessonStatus getStatus() {
        return status;
    }

    public void setStatus(LessonStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
