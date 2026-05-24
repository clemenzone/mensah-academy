package com.mensahacademy.dto;

import com.mensahacademy.entity.AttemptStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO representing the result of a quiz attempt after grading.
 */
public class QuizAttemptResult {

    private Long attemptId;
    private Long quizId;
    private String quizTitle;
    private Integer totalScore;
    private Integer passingScore;
    private boolean passed;
    private AttemptStatus status;
    private LocalDateTime submittedAt;
    private List<AnswerResult> answers;

    public QuizAttemptResult() {
    }

    public Long getAttemptId() {
        return attemptId;
    }

    public void setAttemptId(Long attemptId) {
        this.attemptId = attemptId;
    }

    public Long getQuizId() {
        return quizId;
    }

    public void setQuizId(Long quizId) {
        this.quizId = quizId;
    }

    public String getQuizTitle() {
        return quizTitle;
    }

    public void setQuizTitle(String quizTitle) {
        this.quizTitle = quizTitle;
    }

    public Integer getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Integer totalScore) {
        this.totalScore = totalScore;
    }

    public Integer getPassingScore() {
        return passingScore;
    }

    public void setPassingScore(Integer passingScore) {
        this.passingScore = passingScore;
    }

    public boolean isPassed() {
        return passed;
    }

    public void setPassed(boolean passed) {
        this.passed = passed;
    }

    public AttemptStatus getStatus() {
        return status;
    }

    public void setStatus(AttemptStatus status) {
        this.status = status;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public List<AnswerResult> getAnswers() {
        return answers;
    }

    public void setAnswers(List<AnswerResult> answers) {
        this.answers = answers;
    }

    /**
     * Nested DTO representing the result of a single answer.
     */
    public static class AnswerResult {

        private Long questionId;
        private String questionText;
        private boolean correct;
        private Integer pointsAwarded;
        private String status;

        public AnswerResult() {
        }

        public Long getQuestionId() {
            return questionId;
        }

        public void setQuestionId(Long questionId) {
            this.questionId = questionId;
        }

        public String getQuestionText() {
            return questionText;
        }

        public void setQuestionText(String questionText) {
            this.questionText = questionText;
        }

        public boolean isCorrect() {
            return correct;
        }

        public void setCorrect(boolean correct) {
            this.correct = correct;
        }

        public Integer getPointsAwarded() {
            return pointsAwarded;
        }

        public void setPointsAwarded(Integer pointsAwarded) {
            this.pointsAwarded = pointsAwarded;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}
