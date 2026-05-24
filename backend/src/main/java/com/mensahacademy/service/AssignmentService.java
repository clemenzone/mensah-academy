package com.mensahacademy.service;

import com.mensahacademy.dto.*;
import com.mensahacademy.entity.Assignment;
import com.mensahacademy.entity.AssignmentSubmission;

import java.util.List;

/**
 * Service interface for assignment management including CRUD, submission, and grading.
 */
public interface AssignmentService {

    /**
     * Creates a new assignment for a course. Only the course teacher can create assignments.
     */
    Assignment createAssignment(Long courseId, CreateAssignmentRequest request, Long teacherId);

    /**
     * Updates an existing assignment. Only the course teacher can update.
     */
    Assignment updateAssignment(Long courseId, Long assignmentId, CreateAssignmentRequest request, Long teacherId);

    /**
     * Deletes an assignment. Only the course teacher can delete.
     */
    void deleteAssignment(Long courseId, Long assignmentId, Long teacherId);

    /**
     * Lists all assignments for a course.
     */
    List<Assignment> getAssignmentsForCourse(Long courseId);

    /**
     * Gets a single assignment by ID within a course.
     */
    Assignment getAssignment(Long courseId, Long assignmentId);

    /**
     * Submits an assignment. Enforces deadline — rejects if current time is after due date.
     * Sets status to PENDING_REVIEW and submittedAt to now.
     */
    AssignmentSubmission submitAssignment(Long courseId, Long assignmentId, Long studentId,
                                          SubmitAssignmentRequest request);

    /**
     * Lists all submissions for an assignment. Only the course teacher can view.
     */
    List<AssignmentSubmission> getSubmissions(Long courseId, Long assignmentId, Long teacherId);

    /**
     * Grades a submission. Sets score, feedback, status to GRADED, and gradedAt to now.
     */
    AssignmentSubmission gradeSubmission(Long submissionId, GradeRequest request, Long teacherId);
}
