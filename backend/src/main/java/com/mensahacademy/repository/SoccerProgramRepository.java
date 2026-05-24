package com.mensahacademy.repository;

import com.mensahacademy.entity.SoccerProgram;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SoccerProgramRepository extends JpaRepository<SoccerProgram, Long> {

    List<SoccerProgram> findByMinAgeLessThanEqualAndMaxAgeGreaterThanEqual(Integer age, Integer age2);
}
