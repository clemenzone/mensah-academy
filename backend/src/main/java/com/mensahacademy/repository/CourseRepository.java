package com.mensahacademy.repository;

import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    Page<Course> findByStatus(CourseStatus status, Pageable pageable);

    List<Course> findByTeacherId(Long teacherId);

    @Query("SELECT c FROM Course c WHERE c.status = :status AND " +
           "(LOWER(c.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(c.category) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Course> searchByTitleOrCategory(@Param("query") String query,
                                         @Param("status") CourseStatus status,
                                         Pageable pageable);

    @Query("SELECT c FROM Course c WHERE " +
           "LOWER(c.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(c.category) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Course> searchByTitleOrCategory(@Param("query") String query, Pageable pageable);

    List<Course> findByCategory(String category);

    long countByTeacherId(Long teacherId);

    long countByStatus(CourseStatus status);
}
