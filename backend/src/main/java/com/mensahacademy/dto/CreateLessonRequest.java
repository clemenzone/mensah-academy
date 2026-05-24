package com.mensahacademy.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * DTO for creating a new video lesson.
 */
public class CreateLessonRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    private Integer orderPosition;

    public CreateLessonRequest() {
    }

    public CreateLessonRequest(String title, String description, Integer orderPosition) {
        this.title = title;
        this.description = description;
        this.orderPosition = orderPosition;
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

    public Integer getOrderPosition() {
        return orderPosition;
    }

    public void setOrderPosition(Integer orderPosition) {
        this.orderPosition = orderPosition;
    }
}
