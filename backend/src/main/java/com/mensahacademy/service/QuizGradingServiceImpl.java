package com.mensahacademy.service;

import com.mensahacademy.dto.QuizAnswerRequest;
import com.mensahacademy.dto.QuizAttemptResult;
import com.mensahacademy.entity.*;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of QuizGradingService handling quiz attempt grading.
 * Auto-grades MULTIPLE_CHOICE and TRUE_FALSE questions.
 * Marks SHORT_ANSWER questions as PENDING_REVIEW.
 */
@Service
@Transactional
public class QuizGradingServiceImpl implements QuizGradingService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizAnswerRepository quizAnswerRepository;
    private final AnswerOptionRepository answerOptionRepository;
    private final UserRepository userRepository;

    public QuizGradingServiceImpl(QuizRepository quizRepository,
                                  QuestionRepository questionRepository,
                                  QuizAttemptRepository quizAttemptRepository,
                                  QuizAnswerRepository quizAnswerRepository,
                                  AnswerOptionRepository answerOptionRepository,
                                  UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.quizAnswerRepository = quizAnswerRepository;
        this.answerOptionRepository = answerOptionRepository;
        this.userRepository = userRepository;
    }

    @Override
    public QuizAttemptResult gradeAttempt(Long quizId, Long studentId, List<QuizAnswerRequest> answers) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", quizId));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", studentId));

        // Retake prevention: check for existing completed/pending_review attempt
        if (!quiz.isAllowRetakes()) {
            List<QuizAttempt> existingAttempts = quizAttemptRepository.findByQuizIdAndStudentId(quizId, studentId);
            boolean hasCompletedAttempt = existingAttempts.stream()
                    .anyMatch(a -> a.getStatus() == AttemptStatus.COMPLETED
                            || a.getStatus() == AttemptStatus.PENDING_REVIEW);
            if (hasCompletedAttempt) {
                throw new ValidationException("Retakes are not allowed for this quiz. You have already completed this quiz.");
            }
        }

        // Create the attempt
        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(student);
        attempt.setStartedAt(LocalDateTime.now());
        attempt.setSubmittedAt(LocalDateTime.now());

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        // Grade each answer
        int totalScore = 0;
        boolean hasShortAnswer = false;
        List<QuizAnswer> gradedAnswers = new ArrayList<>();

        for (QuizAnswerRequest answerRequest : answers) {
            Question question = questionRepository.findById(answerRequest.getQuestionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Question", answerRequest.getQuestionId()));

            QuizAnswer quizAnswer = new QuizAnswer();
            quizAnswer.setAttempt(savedAttempt);
            quizAnswer.setQuestion(question);
            quizAnswer.setSelectedOptionId(answerRequest.getSelectedOptionId());
            quizAnswer.setShortAnswerText(answerRequest.getShortAnswerText());

            if (question.getType() == QuestionType.SHORT_ANSWER) {
                // Short answer: mark as pending review, don't award points yet
                quizAnswer.setCorrect(false);
                quizAnswer.setPointsAwarded(0);
                quizAnswer.setStatus(AnswerStatus.PENDING_REVIEW);
                hasShortAnswer = true;
            } else {
                // MULTIPLE_CHOICE or TRUE_FALSE: auto-grade
                boolean isCorrect = gradeObjectiveQuestion(question, answerRequest.getSelectedOptionId());
                quizAnswer.setCorrect(isCorrect);
                quizAnswer.setPointsAwarded(isCorrect ? question.getPoints() : 0);
                quizAnswer.setStatus(AnswerStatus.GRADED);
                if (isCorrect) {
                    totalScore += question.getPoints();
                }
            }

            gradedAnswers.add(quizAnswer);
        }

        quizAnswerRepository.saveAll(gradedAnswers);

        // Update attempt with results
        savedAttempt.setTotalScore(totalScore);
        savedAttempt.setPassed(totalScore >= quiz.getPassingScore());
        savedAttempt.setStatus(hasShortAnswer ? AttemptStatus.PENDING_REVIEW : AttemptStatus.COMPLETED);
        savedAttempt.setAnswers(gradedAnswers);
        quizAttemptRepository.save(savedAttempt);

        // Build result DTO
        return buildAttemptResult(savedAttempt, quiz, gradedAnswers);
    }

    @Override
    public QuizAnswer gradeShortAnswer(Long answerId, Integer pointsAwarded, boolean correct) {
        QuizAnswer answer = quizAnswerRepository.findById(answerId)
                .orElseThrow(() -> new ResourceNotFoundException("QuizAnswer", answerId));

        if (answer.getStatus() != AnswerStatus.PENDING_REVIEW) {
            throw new ValidationException("This answer has already been graded");
        }

        answer.setCorrect(correct);
        answer.setPointsAwarded(pointsAwarded);
        answer.setStatus(AnswerStatus.GRADED);

        QuizAnswer savedAnswer = quizAnswerRepository.save(answer);

        // Recalculate attempt totals
        recalculateAttemptScore(answer.getAttempt());

        return savedAnswer;
    }

    /**
     * Grades an objective question (MC or TF) by comparing the selected option
     * with the correct answer option for the question.
     */
    private boolean gradeObjectiveQuestion(Question question, Long selectedOptionId) {
        if (selectedOptionId == null) {
            return false;
        }

        List<AnswerOption> correctOptions = answerOptionRepository.findByQuestionIdAndCorrectTrue(question.getId());
        return correctOptions.stream()
                .anyMatch(option -> option.getId().equals(selectedOptionId));
    }

    /**
     * Recalculates the total score and status of an attempt after a short answer is graded.
     */
    private void recalculateAttemptScore(QuizAttempt attempt) {
        List<QuizAnswer> allAnswers = quizAnswerRepository.findByAttemptId(attempt.getId());

        int totalScore = 0;
        boolean hasPendingReview = false;

        for (QuizAnswer answer : allAnswers) {
            if (answer.getStatus() == AnswerStatus.PENDING_REVIEW) {
                hasPendingReview = true;
            }
            if (answer.getPointsAwarded() != null) {
                totalScore += answer.getPointsAwarded();
            }
        }

        attempt.setTotalScore(totalScore);
        attempt.setPassed(totalScore >= attempt.getQuiz().getPassingScore());
        attempt.setStatus(hasPendingReview ? AttemptStatus.PENDING_REVIEW : AttemptStatus.COMPLETED);
        quizAttemptRepository.save(attempt);
    }

    private QuizAttemptResult buildAttemptResult(QuizAttempt attempt, Quiz quiz, List<QuizAnswer> answers) {
        QuizAttemptResult result = new QuizAttemptResult();
        result.setAttemptId(attempt.getId());
        result.setQuizId(quiz.getId());
        result.setQuizTitle(quiz.getTitle());
        result.setTotalScore(attempt.getTotalScore());
        result.setPassingScore(quiz.getPassingScore());
        result.setPassed(attempt.isPassed());
        result.setStatus(attempt.getStatus());
        result.setSubmittedAt(attempt.getSubmittedAt());

        List<QuizAttemptResult.AnswerResult> answerResults = new ArrayList<>();
        for (QuizAnswer answer : answers) {
            QuizAttemptResult.AnswerResult ar = new QuizAttemptResult.AnswerResult();
            ar.setQuestionId(answer.getQuestion().getId());
            ar.setQuestionText(answer.getQuestion().getQuestionText());
            ar.setCorrect(answer.isCorrect());
            ar.setPointsAwarded(answer.getPointsAwarded());
            ar.setStatus(answer.getStatus().name());
            answerResults.add(ar);
        }
        result.setAnswers(answerResults);

        return result;
    }
}
