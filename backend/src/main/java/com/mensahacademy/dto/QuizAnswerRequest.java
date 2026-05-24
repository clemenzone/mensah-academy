package com.mensahacademy.dto;

import jakarta.validation.constraints.NotNull;

/**
 * DTO representing a student's answer to a single quiz question.
 */
public class QuizAnswerRequest {

    @NotNull(message = "Question ID is required")
    private Long questionId;

    /**
     * The selected option ID for MULTIPLE_CHOICE or TRUE_FALSE questions.
     * Null for SHORT_ANSWER questions.
     */
    private Long selectedOptionId;

    /**
     * The text answer for SHORT_ANSWER questions.
     * Null for MULTIPLE_CHOICE and TRUE_FALSE questions.
     */
    private String shortAnswerText;

    public QuizAnswerRequest() {
    }

    public QuizAnswerRequest(Long questionId, Long selectedOptionId, String shortAnswerText) {
        this.questionId = questionId;
        this.selectedOptionId = selectedOptionId;
        this.shortAnswerText = shortAnswerText;
    }

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public Long getSelectedOptionId() {
        return selectedOptionId;
    }

    public void setSelectedOptionId(Long selectedOptionId) {
        this.selectedOptionId = selectedOptionId;
    }

    public String getShortAnswerText() {
        return shortAnswerText;
    }

    public void setShortAnswerText(String shortAnswerText) {
        this.shortAnswerText = shortAnswerText;
    }
}
