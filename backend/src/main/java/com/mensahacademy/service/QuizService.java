package com.mensahacademy.service;

import com.mensahacademy.dto.CreateQuizRequest;
import com.mensahacademy.entity.Quiz;

import java.util.List;

/**
 * Service interface for quiz CRUD operations.
 */
public interface QuizService {

    Quiz createQuiz(Long courseId, CreateQuizRequest request, Long teacherId);

    Quiz updateQuiz(Long quizId, CreateQuizRequest request, Long teacherId);

    void deleteQuiz(Long quizId, Long teacherId);

    Quiz getQuiz(Long quizId);

    List<Quiz> getQuizzesByCourse(Long courseId);
}
