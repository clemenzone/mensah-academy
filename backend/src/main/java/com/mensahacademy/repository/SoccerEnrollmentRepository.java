package com.mensahacademy.repository;

import com.mensahacademy.entity.SoccerEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SoccerEnrollmentRepository extends JpaRepository<SoccerEnrollment, Long> {

    List<SoccerEnrollment> findByParentId(Long parentId);

    List<SoccerEnrollment> findByProgramId(Long programId);

    long countByProgramId(Long programId);
}
