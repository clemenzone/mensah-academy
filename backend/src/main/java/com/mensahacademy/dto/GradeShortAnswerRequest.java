package com.mensahacademy.dto;

import jakarta.validation.constraints.NotNull;

/**
 * DTO for grading a short answer quiz question.
 */
public class GradeShortAnswerRequest {

    @NotNull(message = "Points awarded is required")
    private Integer pointsAwarded;

    @NotNull(message = "Correct flag is required")
    private Boolean correct;

    public GradeShortAnswerRequest() {
    }

    public GradeShortAnswerRequest(Integer pointsAwarded, Boolean correct) {
        this.pointsAwarded = pointsAwarded;
        this.correct = correct;
    }

    public Integer getPointsAwarded() {
        return pointsAwarded;
    }

    public void setPointsAwarded(Integer pointsAwarded) {
        this.pointsAwarded = pointsAwarded;
    }

    public Boolean getCorrect() {
        return correct;
    }

    public void setCorrect(Boolean correct) {
        this.correct = correct;
    }
}
