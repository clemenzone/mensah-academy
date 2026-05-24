package com.mensahacademy.repository;

import com.mensahacademy.entity.AttemptStatus;
import com.mensahacademy.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    List<QuizAttempt> findByQuizIdAndStudentId(Long quizId, Long studentId);

    Optional<QuizAttempt> findFirstByQuizIdAndStudentIdOrderBySubmittedAtDesc(Long quizId, Long studentId);

    List<QuizAttempt> findByQuizId(Long quizId);

    List<QuizAttempt> findByStudentId(Long studentId);

    boolean existsByQuizIdAndStudentId(Long quizId, Long studentId);

    long countByQuizId(Long quizId);

    @Query("SELECT COUNT(a) FROM QuizAttempt a WHERE a.quiz.course.id = :courseId")
    long countByCourseId(@Param("courseId") Long courseId);

    @Query("SELECT COUNT(a) FROM QuizAttempt a WHERE a.quiz.course.id = :courseId AND a.status = :status")
    long countByCourseIdAndStatus(@Param("courseId") Long courseId, @Param("status") AttemptStatus status);

    @Query("SELECT AVG(a.totalScore) FROM QuizAttempt a WHERE a.quiz.id = :quizId AND a.status = 'COMPLETED'")
    Double findAverageScoreByQuizId(@Param("quizId") Long quizId);

    @Query("SELECT a FROM QuizAttempt a WHERE a.quiz.course.teacher.id = :teacherId AND a.status = :status")
    List<QuizAttempt> findByTeacherIdAndStatus(@Param("teacherId") Long teacherId,
                                               @Param("status") AttemptStatus status);

    @Query("SELECT COUNT(a) FROM QuizAttempt a WHERE a.student.id = :studentId AND a.quiz.course.id = :courseId")
    long countByStudentIdAndCourseId(@Param("studentId") Long studentId, @Param("courseId") Long courseId);

    @Query("SELECT a FROM QuizAttempt a WHERE a.student.id = :studentId AND a.quiz.course.id = :courseId")
    List<QuizAttempt> findByStudentIdAndCourseId(@Param("studentId") Long studentId, @Param("courseId") Long courseId);
}
