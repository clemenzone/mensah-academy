package com.mensahacademy.service;

import com.mensahacademy.dto.CheckoutSessionResponse;
import com.mensahacademy.dto.SoccerEnrollmentRequest;
import com.mensahacademy.dto.SoccerProgramDto;
import com.mensahacademy.entity.SoccerProgram;

import java.time.LocalDate;
import java.util.List;

/**
 * Service interface for Soccer Academy operations.
 */
public interface SoccerAcademyService {

    /**
     * Lists all available soccer programs.
     */
    List<SoccerProgramDto> listPrograms();

    /**
     * Gets a soccer program by ID.
     */
    SoccerProgramDto getProgram(Long programId);

    /**
     * Creates a new soccer program (admin only).
     */
    SoccerProgramDto createProgram(SoccerProgramDto request);

    /**
     * Updates an existing soccer program (admin only).
     */
    SoccerProgramDto updateProgram(Long programId, SoccerProgramDto request);

    /**
     * Deletes a soccer program (admin only).
     */
    void deleteProgram(Long programId);

    /**
     * Validates whether a child's age (in complete years) falls within
     * the program's [minAge, maxAge] range.
     *
     * @param childDob the child's date of birth
     * @param program the soccer program with age constraints
     * @return true if the child's age is within the allowed range
     */
    boolean validateChildAge(LocalDate childDob, SoccerProgram program);

    /**
     * Creates a soccer enrollment and initiates Stripe checkout for the program fee.
     *
     * @param request the enrollment request containing program and child details
     * @param parentId the authenticated parent's user ID
     * @return checkout session response with Stripe URL
     */
    CheckoutSessionResponse createSoccerEnrollment(SoccerEnrollmentRequest request, Long parentId);
}
