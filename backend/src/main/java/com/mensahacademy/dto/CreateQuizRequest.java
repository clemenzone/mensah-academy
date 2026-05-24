package com.mensahacademy.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

/**
 * DTO for creating a new quiz with questions and answer options.
 */
public class CreateQuizRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private Integer timeLimitMinutes;

    @NotNull(message = "Passing score is required")
    @Positive(message = "Passing score must be positive")
    private Integer passingScore;

    private boolean allowRetakes;

    @Valid
    private List<QuestionRequest> questions;

    public CreateQuizRequest() {
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Integer getTimeLimitMinutes() {
        return timeLimitMinutes;
    }

    public void setTimeLimitMinutes(Integer timeLimitMinutes) {
        this.timeLimitMinutes = timeLimitMinutes;
    }

    public Integer getPassingScore() {
        return passingScore;
    }

    public void setPassingScore(Integer passingScore) {
        this.passingScore = passingScore;
    }

    public boolean isAllowRetakes() {
        return allowRetakes;
    }

    public void setAllowRetakes(boolean allowRetakes) {
        this.allowRetakes = allowRetakes;
    }

    public List<QuestionRequest> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionRequest> questions) {
        this.questions = questions;
    }

    /**
     * Nested DTO for a question within a quiz creation request.
     */
    public static class QuestionRequest {

        @NotBlank(message = "Question text is required")
        private String questionText;

        @NotNull(message = "Question type is required")
        private String type;

        @NotNull(message = "Points are required")
        @Positive(message = "Points must be positive")
        private Integer points;

        private Integer orderPosition;

        @Valid
        private List<AnswerOptionRequest> answerOptions;

        public QuestionRequest() {
        }

        public String getQuestionText() {
            return questionText;
        }

        public void setQuestionText(String questionText) {
            this.questionText = questionText;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public Integer getPoints() {
            return points;
        }

        public void setPoints(Integer points) {
            this.points = points;
        }

        public Integer getOrderPosition() {
            return orderPosition;
        }

        public void setOrderPosition(Integer orderPosition) {
            this.orderPosition = orderPosition;
        }

        public List<AnswerOptionRequest> getAnswerOptions() {
            return answerOptions;
        }

        public void setAnswerOptions(List<AnswerOptionRequest> answerOptions) {
            this.answerOptions = answerOptions;
        }
    }

    /**
     * Nested DTO for an answer option within a question.
     */
    public static class AnswerOptionRequest {

        @NotBlank(message = "Option text is required")
        private String optionText;

        private boolean correct;

        public AnswerOptionRequest() {
        }

        public String getOptionText() {
            return optionText;
        }

        public void setOptionText(String optionText) {
            this.optionText = optionText;
        }

        public boolean isCorrect() {
            return correct;
        }

        public void setCorrect(boolean correct) {
            this.correct = correct;
        }
    }
}
