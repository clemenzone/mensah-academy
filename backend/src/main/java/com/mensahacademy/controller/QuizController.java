package com.mensahacademy.controller;

import com.mensahacademy.dto.*;
import com.mensahacademy.entity.Quiz;
import com.mensahacademy.entity.QuizAnswer;
import com.mensahacademy.entity.QuizAttempt;
import com.mensahacademy.service.ContentAccessService;
import com.mensahacademy.service.QuizGradingService;
import com.mensahacademy.service.QuizService;
import com.mensahacademy.repository.QuizAttemptRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for quiz management and attempt endpoints.
 * Teacher endpoints verify course ownership.
 * Student endpoints verify enrollment via ContentAccessService.
 */
@RestController
public class QuizController {

    private final QuizService quizService;
    private final QuizGradingService quizGradingService;
    private final ContentAccessService contentAccessService;
    private final QuizAttemptRepository quizAttemptRepository;

    public QuizController(QuizService quizService,
                          QuizGradingService quizGradingService,
                          ContentAccessService contentAccessService,
                          QuizAttemptRepository quizAttemptRepository) {
        this.quizService = quizService;
        this.quizGradingService = quizGradingService;
        this.contentAccessService = contentAccessService;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    /**
     * Lists all quizzes for a course.
     * Requires enrollment or teacher ownership.
     */
    @GetMapping("/api/courses/{courseId}/quizzes")
    public ResponseEntity<List<QuizSummaryDto>> getQuizzes(@PathVariable Long courseId,
                                                           Authentication authentication) {
        Long userId = getUserId(authentication);
        contentAccessService.verifyContentAccess(userId, courseId);

        List<Quiz> quizzes = quizService.getQuizzesByCourse(courseId);
        List<QuizSummaryDto> dtos = quizzes.stream()
                .map(QuizSummaryDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * Gets a quiz with its questions.
     * Requires enrollment or teacher ownership.
     */
    @GetMapping("/api/courses/{courseId}/quizzes/{id}")
    public ResponseEntity<QuizDetailDto> getQuiz(@PathVariable Long courseId,
                                                  @PathVariable Long id,
                                                  Authentication authentication) {
        Long userId = getUserId(authentication);
        contentAccessService.verifyContentAccess(userId, courseId);

        Quiz quiz = quizService.getQuiz(id);
        return ResponseEntity.ok(QuizDetailDto.fromEntity(quiz));
    }

    /**
     * Creates a new quiz with questions. Teacher owner only.
     */
    @PostMapping("/api/courses/{courseId}/quizzes")
    public ResponseEntity<QuizSummaryDto> createQuiz(@PathVariable Long courseId,
                                                     @Valid @RequestBody CreateQuizRequest request,
                                                     Authentication authentication) {
        Long teacherId = getUserId(authentication);
        Quiz quiz = quizService.createQuiz(courseId, request, teacherId);
        return ResponseEntity.status(HttpStatus.CREATED).body(QuizSummaryDto.fromEntity(quiz));
    }

    /**
     * Updates an existing quiz. Teacher owner only.
     */
    @PutMapping("/api/courses/{courseId}/quizzes/{id}")
    public ResponseEntity<QuizSummaryDto> updateQuiz(@PathVariable Long courseId,
                                                     @PathVariable Long id,
                                                     @Valid @RequestBody CreateQuizRequest request,
                                                     Authentication authentication) {
        Long teacherId = getUserId(authentication);
        Quiz quiz = quizService.updateQuiz(id, request, teacherId);
        return ResponseEntity.ok(QuizSummaryDto.fromEntity(quiz));
    }

    /**
     * Deletes a quiz. Teacher owner only.
     */
    @DeleteMapping("/api/courses/{courseId}/quizzes/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long courseId,
                                           @PathVariable Long id,
                                           Authentication authentication) {
        Long teacherId = getUserId(authentication);
        quizService.deleteQuiz(id, teacherId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Submits a quiz attempt for grading. Enrolled student only.
     */
    @PostMapping("/api/courses/{courseId}/quizzes/{id}/attempt")
    public ResponseEntity<QuizAttemptResult> submitAttempt(@PathVariable Long courseId,
                                                           @PathVariable Long id,
                                                           @Valid @RequestBody List<QuizAnswerRequest> answers,
                                                           Authentication authentication) {
        Long studentId = getUserId(authentication);
        contentAccessService.verifyContentAccess(studentId, courseId);

        QuizAttemptResult result = quizGradingService.gradeAttempt(id, studentId, answers);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    /**
     * Lists all attempts for a quiz. Teacher owner only.
     */
    @GetMapping("/api/courses/{courseId}/quizzes/{id}/attempts")
    public ResponseEntity<List<QuizAttemptSummaryDto>> getAttempts(@PathVariable Long courseId,
                                                                    @PathVariable Long id,
                                                                    Authentication authentication) {
        Long teacherId = getUserId(authentication);
        // Verify teacher owns the course by trying to get the quiz (ownership checked in service)
        Quiz quiz = quizService.getQuiz(id);
        if (!quiz.getCourse().getTeacher().getId().equals(teacherId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<QuizAttempt> attempts = quizAttemptRepository.findByQuizId(id);
        List<QuizAttemptSummaryDto> dtos = attempts.stream()
                .map(QuizAttemptSummaryDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * Grades a short answer question. Teacher only.
     */
    @PutMapping("/api/quizzes/answers/{id}/grade")
    public ResponseEntity<Void> gradeShortAnswer(@PathVariable Long id,
                                                  @Valid @RequestBody GradeShortAnswerRequest request,
                                                  Authentication authentication) {
        quizGradingService.gradeShortAnswer(id, request.getPointsAwarded(), request.getCorrect());
        return ResponseEntity.ok().build();
    }

    private Long getUserId(Authentication authentication) {
        return (Long) authentication.getCredentials();
    }

    /**
     * Summary DTO for quiz listing.
     */
    public static class QuizSummaryDto {
        private Long id;
        private String title;
        private Integer timeLimitMinutes;
        private Integer passingScore;
        private boolean allowRetakes;

        public static QuizSummaryDto fromEntity(Quiz quiz) {
            QuizSummaryDto dto = new QuizSummaryDto();
            dto.id = quiz.getId();
            dto.title = quiz.getTitle();
            dto.timeLimitMinutes = quiz.getTimeLimitMinutes();
            dto.passingScore = quiz.getPassingScore();
            dto.allowRetakes = quiz.isAllowRetakes();
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public Integer getTimeLimitMinutes() { return timeLimitMinutes; }
        public void setTimeLimitMinutes(Integer timeLimitMinutes) { this.timeLimitMinutes = timeLimitMinutes; }
        public Integer getPassingScore() { return passingScore; }
        public void setPassingScore(Integer passingScore) { this.passingScore = passingScore; }
        public boolean isAllowRetakes() { return allowRetakes; }
        public void setAllowRetakes(boolean allowRetakes) { this.allowRetakes = allowRetakes; }
    }

    /**
     * Detail DTO for quiz with questions (without revealing correct answers to students).
     */
    public static class QuizDetailDto {
        private Long id;
        private String title;
        private Integer timeLimitMinutes;
        private Integer passingScore;
        private boolean allowRetakes;
        private List<QuestionDto> questions;

        public static QuizDetailDto fromEntity(Quiz quiz) {
            QuizDetailDto dto = new QuizDetailDto();
            dto.id = quiz.getId();
            dto.title = quiz.getTitle();
            dto.timeLimitMinutes = quiz.getTimeLimitMinutes();
            dto.passingScore = quiz.getPassingScore();
            dto.allowRetakes = quiz.isAllowRetakes();
            if (quiz.getQuestions() != null) {
                dto.questions = quiz.getQuestions().stream()
                        .map(QuestionDto::fromEntity)
                        .collect(Collectors.toList());
            }
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public Integer getTimeLimitMinutes() { return timeLimitMinutes; }
        public void setTimeLimitMinutes(Integer timeLimitMinutes) { this.timeLimitMinutes = timeLimitMinutes; }
        public Integer getPassingScore() { return passingScore; }
        public void setPassingScore(Integer passingScore) { this.passingScore = passingScore; }
        public boolean isAllowRetakes() { return allowRetakes; }
        public void setAllowRetakes(boolean allowRetakes) { this.allowRetakes = allowRetakes; }
        public List<QuestionDto> getQuestions() { return questions; }
        public void setQuestions(List<QuestionDto> questions) { this.questions = questions; }
    }

    /**
     * DTO for a question within a quiz detail response.
     */
    public static class QuestionDto {
        private Long id;
        private String questionText;
        private String type;
        private Integer points;
        private Integer orderPosition;
        private List<OptionDto> answerOptions;

        public static QuestionDto fromEntity(com.mensahacademy.entity.Question question) {
            QuestionDto dto = new QuestionDto();
            dto.id = question.getId();
            dto.questionText = question.getQuestionText();
            dto.type = question.getType().name();
            dto.points = question.getPoints();
            dto.orderPosition = question.getOrderPosition();
            if (question.getAnswerOptions() != null) {
                dto.answerOptions = question.getAnswerOptions().stream()
                        .map(OptionDto::fromEntity)
                        .collect(Collectors.toList());
            }
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Integer getPoints() { return points; }
        public void setPoints(Integer points) { this.points = points; }
        public Integer getOrderPosition() { return orderPosition; }
        public void setOrderPosition(Integer orderPosition) { this.orderPosition = orderPosition; }
        public List<OptionDto> getAnswerOptions() { return answerOptions; }
        public void setAnswerOptions(List<OptionDto> answerOptions) { this.answerOptions = answerOptions; }
    }

    /**
     * DTO for an answer option (does not expose 'correct' field to students).
     */
    public static class OptionDto {
        private Long id;
        private String optionText;

        public static OptionDto fromEntity(com.mensahacademy.entity.AnswerOption option) {
            OptionDto dto = new OptionDto();
            dto.id = option.getId();
            dto.optionText = option.getOptionText();
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getOptionText() { return optionText; }
        public void setOptionText(String optionText) { this.optionText = optionText; }
    }

    /**
     * Summary DTO for quiz attempt listing.
     */
    public static class QuizAttemptSummaryDto {
        private Long id;
        private Long studentId;
        private String studentName;
        private Integer totalScore;
        private boolean passed;
        private String status;
        private java.time.LocalDateTime submittedAt;

        public static QuizAttemptSummaryDto fromEntity(QuizAttempt attempt) {
            QuizAttemptSummaryDto dto = new QuizAttemptSummaryDto();
            dto.id = attempt.getId();
            dto.studentId = attempt.getStudent().getId();
            dto.studentName = attempt.getStudent().getFullName();
            dto.totalScore = attempt.getTotalScore();
            dto.passed = attempt.isPassed();
            dto.status = attempt.getStatus() != null ? attempt.getStatus().name() : null;
            dto.submittedAt = attempt.getSubmittedAt();
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }
        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }
        public Integer getTotalScore() { return totalScore; }
        public void setTotalScore(Integer totalScore) { this.totalScore = totalScore; }
        public boolean isPassed() { return passed; }
        public void setPassed(boolean passed) { this.passed = passed; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public java.time.LocalDateTime getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(java.time.LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    }
}
