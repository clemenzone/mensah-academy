package com.mensahacademy.controller;

import com.mensahacademy.dto.AssignmentSubmissionDto;
import com.mensahacademy.dto.GradeRequest;
import com.mensahacademy.entity.AssignmentSubmission;
import com.mensahacademy.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for grading assignment submissions.
 * Separated from AssignmentController because the grade endpoint
 * uses a different base path: /api/assignments/submissions/{id}/grade
 */
@RestController
@RequestMapping("/api/assignments/submissions")
public class AssignmentGradingController {

    private final AssignmentService assignmentService;

    public AssignmentGradingController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    /**
     * Grades a submission. Only the course teacher can grade.
     * Sets score, feedback, status to GRADED, and gradedAt to now.
     */
    @PutMapping("/{id}/grade")
    public ResponseEntity<AssignmentSubmissionDto> gradeSubmission(@PathVariable Long id,
                                                                    @Valid @RequestBody GradeRequest request,
                                                                    Authentication authentication) {
        Long teacherId = getUserId(authentication);
        AssignmentSubmission submission = assignmentService.gradeSubmission(id, request, teacherId);
        return ResponseEntity.ok(AssignmentSubmissionDto.fromEntity(submission));
    }

    private Long getUserId(Authentication authentication) {
        return (Long) authentication.getCredentials();
    }
}
