package com.mensahacademy.dto;

import java.util.List;

/**
 * DTO representing a grades summary for a course.
 * Contains assignment scores and quiz scores.
 */
public class GradesSummaryDto {

    private Long courseId;
    private String courseTitle;
    private List<AssignmentGradeDto> assignmentGrades;
    private List<QuizGradeDto> quizGrades;

    public GradesSummaryDto() {
    }

    public GradesSummaryDto(Long courseId, String courseTitle,
                            List<AssignmentGradeDto> assignmentGrades,
                            List<QuizGradeDto> quizGrades) {
        this.courseId = courseId;
        this.courseTitle = courseTitle;
        this.assignmentGrades = assignmentGrades;
        this.quizGrades = quizGrades;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public List<AssignmentGradeDto> getAssignmentGrades() {
        return assignmentGrades;
    }

    public void setAssignmentGrades(List<AssignmentGradeDto> assignmentGrades) {
        this.assignmentGrades = assignmentGrades;
    }

    public List<QuizGradeDto> getQuizGrades() {
        return quizGrades;
    }

    public void setQuizGrades(List<QuizGradeDto> quizGrades) {
        this.quizGrades = quizGrades;
    }

    /**
     * DTO for an individual assignment grade.
     */
    public static class AssignmentGradeDto {
        private Long assignmentId;
        private String title;
        private Integer score;
        private Integer maxScore;
        private String status;

        public AssignmentGradeDto() {
        }

        public AssignmentGradeDto(Long assignmentId, String title, Integer score,
                                  Integer maxScore, String status) {
            this.assignmentId = assignmentId;
            this.title = title;
            this.score = score;
            this.maxScore = maxScore;
            this.status = status;
        }

        public Long getAssignmentId() {
            return assignmentId;
        }

        public void setAssignmentId(Long assignmentId) {
            this.assignmentId = assignmentId;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public Integer getScore() {
            return score;
        }

        public void setScore(Integer score) {
            this.score = score;
        }

        public Integer getMaxScore() {
            return maxScore;
        }

        public void setMaxScore(Integer maxScore) {
            this.maxScore = maxScore;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }

    /**
     * DTO for an individual quiz grade.
     */
    public static class QuizGradeDto {
        private Long quizId;
        private String title;
        private Integer score;
        private Integer passingScore;
        private boolean passed;
        private String status;

        public QuizGradeDto() {
        }

        public QuizGradeDto(Long quizId, String title, Integer score,
                            Integer passingScore, boolean passed, String status) {
            this.quizId = quizId;
            this.title = title;
            this.score = score;
            this.passingScore = passingScore;
            this.passed = passed;
            this.status = status;
        }

        public Long getQuizId() {
            return quizId;
        }

        public void setQuizId(Long quizId) {
            this.quizId = quizId;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public Integer getScore() {
            return score;
        }

        public void setScore(Integer score) {
            this.score = score;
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

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}
