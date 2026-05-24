package com.mensahacademy.controller;

import com.mensahacademy.dto.*;
import com.mensahacademy.entity.SoccerEnrollment;
import com.mensahacademy.repository.SoccerEnrollmentRepository;
import com.mensahacademy.service.SoccerAcademyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for Soccer Academy endpoints.
 * Handles program listing (public), program CRUD (admin), and enrollment (student_parent).
 */
@RestController
@RequestMapping("/api/soccer")
public class SoccerController {

    private final SoccerAcademyService soccerAcademyService;
    private final SoccerEnrollmentRepository soccerEnrollmentRepository;

    public SoccerController(SoccerAcademyService soccerAcademyService,
                            SoccerEnrollmentRepository soccerEnrollmentRepository) {
        this.soccerAcademyService = soccerAcademyService;
        this.soccerEnrollmentRepository = soccerEnrollmentRepository;
    }

    /**
     * List all available soccer programs (public).
     */
    @GetMapping("/programs")
    public ResponseEntity<List<SoccerProgramDto>> listPrograms() {
        List<SoccerProgramDto> programs = soccerAcademyService.listPrograms();
        return ResponseEntity.ok(programs);
    }

    /**
     * Get a specific soccer program by ID (public).
     */
    @GetMapping("/programs/{id}")
    public ResponseEntity<SoccerProgramDto> getProgram(@PathVariable Long id) {
        SoccerProgramDto program = soccerAcademyService.getProgram(id);
        return ResponseEntity.ok(program);
    }

    /**
     * Create a new soccer program (admin only).
     */
    @PostMapping("/programs")
    public ResponseEntity<SoccerProgramDto> createProgram(@Valid @RequestBody SoccerProgramDto request) {
        SoccerProgramDto created = soccerAcademyService.createProgram(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Update an existing soccer program (admin only).
     */
    @PutMapping("/programs/{id}")
    public ResponseEntity<SoccerProgramDto> updateProgram(@PathVariable Long id,
                                                          @Valid @RequestBody SoccerProgramDto request) {
        SoccerProgramDto updated = soccerAcademyService.updateProgram(id, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete a soccer program (admin only).
     */
    @DeleteMapping("/programs/{id}")
    public ResponseEntity<Void> deleteProgram(@PathVariable Long id) {
        soccerAcademyService.deleteProgram(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Submit enrollment for a soccer program and initiate Stripe checkout (student_parent).
     */
    @PostMapping("/enroll")
    public ResponseEntity<CheckoutSessionResponse> enrollInProgram(
            @Valid @RequestBody SoccerEnrollmentRequest request) {
        Long parentId = getAuthenticatedUserId();
        CheckoutSessionResponse response = soccerAcademyService.createSoccerEnrollment(request, parentId);
        return ResponseEntity.ok(response);
    }

    /**
     * List the authenticated parent's soccer enrollments (student_parent).
     */
    @GetMapping("/my-enrollments")
    public ResponseEntity<List<SoccerEnrollmentDto>> getMyEnrollments() {
        Long parentId = getAuthenticatedUserId();
        List<SoccerEnrollment> enrollments = soccerEnrollmentRepository.findByParentId(parentId);
        List<SoccerEnrollmentDto> dtos = enrollments.stream()
                .map(SoccerEnrollmentDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * Extracts the authenticated user's ID from the SecurityContext.
     */
    private Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (Long) authentication.getCredentials();
    }
}
