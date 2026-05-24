package com.mensahacademy.dto;

import com.mensahacademy.entity.Assignment;

import java.time.LocalDateTime;

/**
 * DTO for assignment responses.
 */
public class AssignmentDto {

    private Long id;
    private Long courseId;
    private String title;
    private String instructions;
    private LocalDateTime dueDate;
    private Integer maxScore;
    private boolean fileUploadRequired;
    private LocalDateTime createdAt;

    public AssignmentDto() {
    }

    public static AssignmentDto fromEntity(Assignment assignment) {
        AssignmentDto dto = new AssignmentDto();
        dto.setId(assignment.getId());
        dto.setCourseId(assignment.getCourse().getId());
        dto.setTitle(assignment.getTitle());
        dto.setInstructions(assignment.getInstructions());
        dto.setDueDate(assignment.getDueDate());
        dto.setMaxScore(assignment.getMaxScore());
        dto.setFileUploadRequired(assignment.isFileUploadRequired());
        dto.setCreatedAt(assignment.getCreatedAt());
        return dto;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
