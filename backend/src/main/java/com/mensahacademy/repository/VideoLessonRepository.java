package com.mensahacademy.repository;

import com.mensahacademy.entity.VideoLesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoLessonRepository extends JpaRepository<VideoLesson, Long> {

    List<VideoLesson> findByCourseIdOrderByOrderPositionAsc(Long courseId);

    long countByCourseId(Long courseId);

    void deleteByCourseId(Long courseId);
}
