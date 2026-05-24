package com.mensahacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;

/**
 * DTO for creating a new assignment.
 */
public class CreateAssignmentRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String instructions;

    @NotNull(message = "Due date is required")
    private LocalDateTime dueDate;

    @NotNull(message = "Max score is required")
    @Positive(message = "Max score must be positive")
    private Integer maxScore;

    private boolean fileUploadRequired;

    public CreateAssignmentRequest() {
    }

    public CreateAssignmentRequest(String title, String instructions, LocalDateTime dueDate,
                                   Integer maxScore, boolean fileUploadRequired) {
        this.title = title;
        this.instructions = instructions;
        this.dueDate = dueDate;
        this.maxScore = maxScore;
        this.fileUploadRequired = fileUploadRequired;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public LocalDateTime getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDateTime dueDate) {
        this.dueDate = dueDate;
    }

    public Integer getMaxScore() {
        return maxScore;
    }

    public void setMaxScore(Integer maxScore) {
        this.maxScore = maxScore;
    }

    public boolean isFileUploadRequired() {
        return fileUploadRequired;
    }

    public void setFileUploadRequired(boolean fileUploadRequired) {
        this.fileUploadRequired = fileUploadRequired;
    }
}
