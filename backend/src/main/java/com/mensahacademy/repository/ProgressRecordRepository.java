package com.mensahacademy.repository;

import com.mensahacademy.entity.ProgressItemType;
import com.mensahacademy.entity.ProgressRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProgressRecordRepository extends JpaRepository<ProgressRecord, Long> {

    List<ProgressRecord> findByUserIdAndCourseId(Long userId, Long courseId);

    Optional<ProgressRecord> findByUserIdAndCourseIdAndVideoLessonId(Long userId, Long courseId, Long videoLessonId);

    Optional<ProgressRecord> findByUserIdAndCourseIdAndAssignmentId(Long userId, Long courseId, Long assignmentId);

    Optional<ProgressRecord> findByUserIdAndCourseIdAndQuizId(Long userId, Long courseId, Long quizId);

    long countByUserIdAndCourseIdAndCompleted(Long userId, Long courseId, boolean completed);

    long countByUserIdAndCourseIdAndItemTypeAndCompleted(Long userId, Long courseId,
                                                         ProgressItemType itemType, boolean completed);

    @Query("SELECT DISTINCT pr.course.id FROM ProgressRecord pr WHERE pr.user.id = :userId")
    List<Long> findDistinctCourseIdsByUserId(@Param("userId") Long userId);

    List<ProgressRecord> findByUserIdAndItemType(Long userId, ProgressItemType itemType);
}
