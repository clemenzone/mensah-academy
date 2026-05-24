package com.mensahacademy.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * DTO for reordering video lessons within a course.
 */
public class ReorderRequest {

    @NotEmpty(message = "Lesson order list must not be empty")
    @Valid
    private List<LessonPosition> lessonPositions;

    public ReorderRequest() {
    }

    public ReorderRequest(List<LessonPosition> lessonPositions) {
        this.lessonPositions = lessonPositions;
    }

    public List<LessonPosition> getLessonPositions() {
        return lessonPositions;
    }

    public void setLessonPositions(List<LessonPosition> lessonPositions) {
        this.lessonPositions = lessonPositions;
    }

    /**
     * Represents a single lesson's new position.
     */
    public static class LessonPosition {

        @NotNull(message = "Lesson ID is required")
        private Long lessonId;

        @NotNull(message = "New position is required")
        private Integer newPosition;

        public LessonPosition() {
        }

        public LessonPosition(Long lessonId, Integer newPosition) {
            this.lessonId = lessonId;
            this.newPosition = newPosition;
        }

        public Long getLessonId() {
            return lessonId;
        }

        public void setLessonId(Long lessonId) {
            this.lessonId = lessonId;
        }

        public Integer getNewPosition() {
            return newPosition;
        }

        public void setNewPosition(Integer newPosition) {
            this.newPosition = newPosition;
        }
    }
}
