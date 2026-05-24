package com.mensahacademy.controller;

import com.mensahacademy.dto.*;
import com.mensahacademy.entity.Assignment;
import com.mensahacademy.entity.AssignmentSubmission;
import com.mensahacademy.service.AssignmentService;
import com.mensahacademy.service.ContentAccessService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for assignment management endpoints.
 * Supports CRUD operations for teachers, submission for enrolled students,
 * and grading for teachers.
 */
@RestController
@RequestMapping("/api/courses/{courseId}/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;
    private final ContentAccessService contentAccessService;

    public AssignmentController(AssignmentService assignmentService,
                                ContentAccessService contentAccessService) {
        this.assignmentService = assignmentService;
        this.contentAccessService = contentAccessService;
    }

    /**
     * Lists all assignments for a course.
     * Requires enrollment or teacher ownership.
     */
    @GetMapping
    public ResponseEntity<List<AssignmentDto>> getAssignments(@PathVariable Long courseId,
                                                              Authentication authentication) {
        Long userId = getUserId(authentication);
        contentAccessService.verifyContentAccess(userId, courseId);

        List<AssignmentDto> assignments = assignmentService.getAssignmentsForCourse(courseId)
                .stream()
                .map(AssignmentDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(assignments);
    }

    /**
     * Gets a single assignment's details.
     * Requires enrollment or teacher ownership.
     */
    @GetMapping("/{id}")
    public ResponseEntity<AssignmentDto> getAssignment(@PathVariable Long courseId,
                                                       @PathVariable Long id,
                                                       Authentication authentication) {
        Long userId = getUserId(authentication);
        contentAccessService.verifyContentAccess(userId, courseId);

        Assignment assignment = assignmentService.getAssignment(courseId, id);
        return ResponseEntity.ok(AssignmentDto.fromEntity(assignment));
    }

    /**
     * Creates a new assignment. Only the course teacher can create.
     */
    @PostMapping
    public ResponseEntity<AssignmentDto> createAssignment(@PathVariable Long courseId,
                                                          @Valid @RequestBody CreateAssignmentRequest request,
                                                          Authentication authentication) {
        Long teacherId = getUserId(authentication);
        Assignment assignment = assignmentService.createAssignment(courseId, request, teacherId);
        return ResponseEntity.status(HttpStatus.CREATED).body(AssignmentDto.fromEntity(assignment));
    }

    /**
     * Updates an existing assignment. Only the course teacher can update.
     */
    @PutMapping("/{id}")
    public ResponseEntity<AssignmentDto> updateAssignment(@PathVariable Long courseId,
                                                          @PathVariable Long id,
                                                          @Valid @RequestBody CreateAssignmentRequest request,
                                                          Authentication authentication) {
        Long teacherId = getUserId(authentication);
        Assignment assignment = assignmentService.updateAssignment(courseId, id, request, teacherId);
        return ResponseEntity.ok(AssignmentDto.fromEntity(assignment));
    }

    /**
     * Deletes an assignment. Only the course teacher can delete.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAssignment(@PathVariable Long courseId,
                                                  @PathVariable Long id,
                                                  Authentication authentication) {
        Long teacherId = getUserId(authentication);
        assignmentService.deleteAssignment(courseId, id, teacherId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Submits an assignment. Only enrolled students can submit.
     * Enforces deadline — rejects if current time is after due date.
     */
    @PostMapping("/{id}/submit")
    public ResponseEntity<AssignmentSubmissionDto> submitAssignment(@PathVariable Long courseId,
                                                                    @PathVariable Long id,
                                                                    @RequestBody SubmitAssignmentRequest request,
                                                                    Authentication authentication) {
        Long studentId = getUserId(authentication);
        contentAccessService.verifyContentAccess(studentId, courseId);

        AssignmentSubmission submission = assignmentService.submitAssignment(courseId, id, studentId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(AssignmentSubmissionDto.fromEntity(submission));
    }

    /**
     * Lists all submissions for an assignment. Only the course teacher can view.
     */
    @GetMapping("/{id}/submissions")
    public ResponseEntity<List<AssignmentSubmissionDto>> getSubmissions(@PathVariable Long courseId,
                                                                        @PathVariable Long id,
                                                                        Authentication authentication) {
        Long teacherId = getUserId(authentication);
        List<AssignmentSubmissionDto> submissions = assignmentService.getSubmissions(courseId, id, teacherId)
                .stream()
                .map(AssignmentSubmissionDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(submissions);
    }

    private Long getUserId(Authentication authentication) {
        return (Long) authentication.getCredentials();
    }
}
