package com.mensahacademy.service;

import com.mensahacademy.dto.CreateAssignmentRequest;
import com.mensahacademy.dto.GradeRequest;
import com.mensahacademy.dto.SubmitAssignmentRequest;
import com.mensahacademy.entity.Assignment;
import com.mensahacademy.entity.AssignmentSubmission;
import com.mensahacademy.entity.Course;
import com.mensahacademy.entity.SubmissionStatus;
import com.mensahacademy.entity.User;
import com.mensahacademy.exception.ResourceNotFoundException;
import com.mensahacademy.exception.ValidationException;
import com.mensahacademy.repository.AssignmentRepository;
import com.mensahacademy.repository.AssignmentSubmissionRepository;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Implementation of AssignmentService providing CRUD, submission, and grading functionality.
 */
@Service
@Transactional
public class AssignmentServiceImpl implements AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public AssignmentServiceImpl(AssignmentRepository assignmentRepository,
                                 AssignmentSubmissionRepository submissionRepository,
                                 CourseRepository courseRepository,
                                 UserRepository userRepository) {
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Override
    public Assignment createAssignment(Long courseId, CreateAssignmentRequest request, Long teacherId) {
        Course course = getCourseAndVerifyOwnership(courseId, teacherId);

        Assignment assignment = new Assignment();
        assignment.setCourse(course);
        assignment.setTitle(request.getTitle());
        assignment.setInstructions(request.getInstructions());
        assignment.setDueDate(request.getDueDate());
        assignment.setMaxScore(request.getMaxScore());
        assignment.setFileUploadRequired(request.isFileUploadRequired());

        return assignmentRepository.save(assignment);
    }

    @Override
    public Assignment updateAssignment(Long courseId, Long assignmentId, CreateAssignmentRequest request,
                                       Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);
        Assignment assignment = getAssignmentInCourse(courseId, assignmentId);

        assignment.setTitle(request.getTitle());
        assignment.setInstructions(request.getInstructions());
        assignment.setDueDate(request.getDueDate());
        assignment.setMaxScore(request.getMaxScore());
        assignment.setFileUploadRequired(request.isFileUploadRequired());

        return assignmentRepository.save(assignment);
    }

    @Override
    public void deleteAssignment(Long courseId, Long assignmentId, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);
        Assignment assignment = getAssignmentInCourse(courseId, assignmentId);
        assignmentRepository.delete(assignment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Assignment> getAssignmentsForCourse(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course", courseId);
        }
        return assignmentRepository.findByCourseId(courseId);
    }

    @Override
    @Transactional(readOnly = true)
    public Assignment getAssignment(Long courseId, Long assignmentId) {
        return getAssignmentInCourse(courseId, assignmentId);
    }

    @Override
    public AssignmentSubmission submitAssignment(Long courseId, Long assignmentId, Long studentId,
                                                 SubmitAssignmentRequest request) {
        Assignment assignment = getAssignmentInCourse(courseId, assignmentId);

        // Deadline enforcement: reject submissions after due date
        if (LocalDateTime.now().isAfter(assignment.getDueDate())) {
            throw new ValidationException("Submission deadline has passed. Due date was: " + assignment.getDueDate());
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", studentId));

        AssignmentSubmission submission = new AssignmentSubmission();
        submission.setAssignment(assignment);
        submission.setStudent(student);
        submission.setResponseText(request.getResponseText());
        submission.setFileUrl(request.getFileUrl());
        submission.setStatus(SubmissionStatus.PENDING_REVIEW);
        submission.setSubmittedAt(LocalDateTime.now());

        return submissionRepository.save(submission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AssignmentSubmission> getSubmissions(Long courseId, Long assignmentId, Long teacherId) {
        getCourseAndVerifyOwnership(courseId, teacherId);
        getAssignmentInCourse(courseId, assignmentId);
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    @Override
    public AssignmentSubmission gradeSubmission(Long submissionId, GradeRequest request, Long teacherId) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("AssignmentSubmission", submissionId));

        // Verify the teacher owns the course this assignment belongs to
        Course course = submission.getAssignment().getCourse();
        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("Only the course teacher can grade submissions");
        }

        // Validate score does not exceed max score
        Integer maxScore = submission.getAssignment().getMaxScore();
        if (request.getScore() > maxScore) {
            throw new ValidationException("Score cannot exceed max score of " + maxScore);
        }

        submission.setScore(request.getScore());
        submission.setFeedback(request.getFeedback());
        submission.setStatus(SubmissionStatus.GRADED);
        submission.setGradedAt(LocalDateTime.now());

        return submissionRepository.save(submission);
    }

    /**
     * Retrieves the course and verifies the teacher is the owner.
     */
    private Course getCourseAndVerifyOwnership(Long courseId, Long teacherId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (!course.getTeacher().getId().equals(teacherId)) {
            throw new AccessDeniedException("Only the course teacher can manage assignments");
        }

        return course;
    }

    /**
     * Retrieves an assignment and verifies it belongs to the specified course.
     */
    private Assignment getAssignmentInCourse(Long courseId, Long assignmentId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", assignmentId));

        if (!assignment.getCourse().getId().equals(courseId)) {
            throw new ResourceNotFoundException("Assignment", assignmentId);
        }

        return assignment;
    }
}
