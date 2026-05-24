package com.mensahacademy.service;

import com.mensahacademy.dto.QuizAnswerRequest;
import com.mensahacademy.dto.QuizAttemptResult;
import com.mensahacademy.entity.QuizAnswer;

import java.util.List;

/**
 * Service interface for quiz grading operations.
 */
public interface QuizGradingService {

    /**
     * Grades a quiz attempt by auto-grading MC/TF questions and marking
     * short answer questions as PENDING_REVIEW.
     */
    QuizAttemptResult gradeAttempt(Long quizId, Long studentId, List<QuizAnswerRequest> answers);

    /**
     * Grades a short answer question manually by a teacher.
     */
    QuizAnswer gradeShortAnswer(Long answerId, Integer pointsAwarded, boolean correct);
}
