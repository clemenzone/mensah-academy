package com.mensahacademy.dto;

/**
 * DTO for updating an existing video lesson.
 */
public class UpdateLessonRequest {

    private String title;

    private String description;

    private Integer orderPosition;

    private String status;

    public UpdateLessonRequest() {
    }

    public UpdateLessonRequest(String title, String description, Integer orderPosition, String status) {
        this.title = title;
        this.description = description;
        this.orderPosition = orderPosition;
        this.status = status;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
