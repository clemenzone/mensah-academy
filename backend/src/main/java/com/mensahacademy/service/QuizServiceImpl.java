package com.mensahacademy.service;

import com.mensahacademy.dto.CreateQuizRequest;
import com.mensahacademy.entity.*;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.QuestionRepository;
import com.mensahacademy.repository.QuizRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of QuizService handling quiz CRUD operations.
 */
@Service
@Transactional
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;

    public QuizServiceImpl(QuizRepository quizRepository,
                           QuestionRepository questionRepository,
                           CourseRepository courseRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
    }

    @Override
    public Quiz createQuiz(Long courseId, CreateQuizRequest request, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        Quiz quiz = new Quiz();
        quiz.setCourse(course);
        quiz.setTitle(request.getTitle());
        quiz.setTimeLimitMinutes(request.getTimeLimitMinutes());
        quiz.setPassingScore(request.getPassingScore());
        quiz.setAllowRetakes(request.isAllowRetakes());

        Quiz savedQuiz = quizRepository.save(quiz);

        if (request.getQuestions() != null) {
            List<Question> questions = buildQuestions(request.getQuestions(), savedQuiz);
            questionRepository.saveAll(questions);
        }

        return savedQuiz;
    }

    @Override
    public Quiz updateQuiz(Long quizId, CreateQuizRequest request, Long teacherId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", quizId));

        if (!quiz.getCourse().getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        quiz.setTitle(request.getTitle());
        quiz.setTimeLimitMinutes(request.getTimeLimitMinutes());
        quiz.setPassingScore(request.getPassingScore());
        quiz.setAllowRetakes(request.isAllowRetakes());

        // Replace questions if provided
        if (request.getQuestions() != null) {
            questionRepository.deleteByQuizId(quizId);
            List<Question> questions = buildQuestions(request.getQuestions(), quiz);
            questionRepository.saveAll(questions);
        }

        return quizRepository.save(quiz);
    }

    @Override
    public void deleteQuiz(Long quizId, Long teacherId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", quizId));

        if (!quiz.getCourse().getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("You are not the owner of this course");
        }

        quizRepository.delete(quiz);
    }

    @Override
    @Transactional(readOnly = true)
    public Quiz getQuiz(Long quizId) {
        return quizRepository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", quizId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Quiz> getQuizzesByCourse(Long courseId) {
        return quizRepository.findByCourseId(courseId);
    }

    private List<Question> buildQuestions(List<CreateQuizRequest.QuestionRequest> questionRequests, Quiz quiz) {
        List<Question> questions = new ArrayList<>();
        for (int i = 0; i < questionRequests.size(); i++) {
            CreateQuizRequest.QuestionRequest qr = questionRequests.get(i);

            Question question = new Question();
            question.setQuiz(quiz);
            question.setQuestionText(qr.getQuestionText());
            question.setType(QuestionType.valueOf(qr.getType()));
            question.setPoints(qr.getPoints());
            question.setOrderPosition(qr.getOrderPosition() != null ? qr.getOrderPosition() : i + 1);

            if (qr.getAnswerOptions() != null) {
                List<AnswerOption> options = new ArrayList<>();
                for (CreateQuizRequest.AnswerOptionRequest aor : qr.getAnswerOptions()) {
                    AnswerOption option = new AnswerOption();
                    option.setQuestion(question);
                    option.setOptionText(aor.getOptionText());
                    option.setCorrect(aor.isCorrect());
                    options.add(option);
                }
                question.setAnswerOptions(options);
            }

            questions.add(question);
        }
        return questions;
    }
}
