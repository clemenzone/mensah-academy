import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import {
  Assignment,
  AssignmentSubmission,
  CreateAssignmentRequest,
  GradeRequest,
  SubmitAssignmentRequest
} from '../models/assignment.model';

@Injectable({
  providedIn: 'root'
})
export class AssignmentService {
  private readonly apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get all assignments for a course.
   */
  getAssignments(courseId: number): Observable<Assignment[]> {
    return this.http.get<Assignment[]>(`${this.apiUrl}/courses/${courseId}/assignments`);
  }

  /**
   * Get a single assignment by ID.
   */
  getAssignment(courseId: number, assignmentId: number): Observable<Assignment> {
    return this.http.get<Assignment>(`${this.apiUrl}/courses/${courseId}/assignments/${assignmentId}`);
  }

  /**
   * Create a new assignment for a course.
   */
  createAssignment(courseId: number, request: CreateAssignmentRequest): Observable<Assignment> {
    return this.http.post<Assignment>(`${this.apiUrl}/courses/${courseId}/assignments`, request);
  }

  /**
   * Update an existing assignment.
   */
  updateAssignment(courseId: number, assignmentId: number, request: CreateAssignmentRequest): Observable<Assignment> {
    return this.http.put<Assignment>(`${this.apiUrl}/courses/${courseId}/assignments/${assignmentId}`, request);
  }

  /**
   * Delete an assignment.
   */
  deleteAssignment(courseId: number, assignmentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/courses/${courseId}/assignments/${assignmentId}`);
  }

  /**
   * Submit an assignment (student).
   */
  submitAssignment(courseId: number, assignmentId: number, request: SubmitAssignmentRequest): Observable<AssignmentSubmission> {
    return this.http.post<AssignmentSubmission>(
      `${this.apiUrl}/courses/${courseId}/assignments/${assignmentId}/submit`,
      request
    );
  }

  /**
   * Get submissions for an assignment (teacher).
   */
  getSubmissions(courseId: number, assignmentId: number): Observable<AssignmentSubmission[]> {
    return this.http.get<AssignmentSubmission[]>(
      `${this.apiUrl}/courses/${courseId}/assignments/${assignmentId}/submissions`
    );
  }

  /**
   * Grade a submission (teacher).
   */
  gradeSubmission(submissionId: number, request: GradeRequest): Observable<AssignmentSubmission> {
    return this.http.put<AssignmentSubmission>(
      `${this.apiUrl}/assignments/submissions/${submissionId}/grade`,
      request
    );
  }
}
