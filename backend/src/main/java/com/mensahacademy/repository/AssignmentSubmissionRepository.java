package com.mensahacademy.repository;

import com.mensahacademy.entity.AssignmentSubmission;
import com.mensahacademy.entity.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {

    List<AssignmentSubmission> findByAssignmentId(Long assignmentId);

    List<AssignmentSubmission> findByStudentId(Long studentId);

    Optional<AssignmentSubmission> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);

    List<AssignmentSubmission> findByStatus(SubmissionStatus status);

    @Query("SELECT s FROM AssignmentSubmission s WHERE s.assignment.course.teacher.id = :teacherId " +
           "AND s.status = :status ORDER BY s.submittedAt ASC")
    List<AssignmentSubmission> findByTeacherIdAndStatus(@Param("teacherId") Long teacherId,
                                                        @Param("status") SubmissionStatus status);

    long countByAssignmentId(Long assignmentId);

    @Query("SELECT COUNT(s) FROM AssignmentSubmission s WHERE s.assignment.course.id = :courseId")
    long countByCourseId(@Param("courseId") Long courseId);

    @Query("SELECT COUNT(s) FROM AssignmentSubmission s WHERE s.assignment.course.id = :courseId " +
           "AND s.status = :status")
    long countByCourseIdAndStatus(@Param("courseId") Long courseId, @Param("status") SubmissionStatus status);

    @Query("SELECT COUNT(s) FROM AssignmentSubmission s WHERE s.student.id = :studentId " +
           "AND s.assignment.course.id = :courseId")
    long countByStudentIdAndCourseId(@Param("studentId") Long studentId, @Param("courseId") Long courseId);

    @Query("SELECT s FROM AssignmentSubmission s WHERE s.student.id = :studentId " +
           "AND s.assignment.course.id = :courseId")
    List<AssignmentSubmission> findByStudentIdAndCourseId(@Param("studentId") Long studentId,
                                                          @Param("courseId") Long courseId);
}
