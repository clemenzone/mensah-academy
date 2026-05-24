import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import {
  Quiz,
  QuizDetail,
  CreateQuizRequest,
  QuizAnswerRequest,
  QuizAttemptResult,
  QuizAttemptSummary,
  GradeShortAnswerRequest
} from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private readonly apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  /**
   * List all quizzes for a course.
   */
  getQuizzes(courseId: number): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.apiUrl}/courses/${courseId}/quizzes`);
  }

  /**
   * Get a single quiz with its questions.
   */
  getQuiz(courseId: number, quizId: number): Observable<QuizDetail> {
    return this.http.get<QuizDetail>(`${this.apiUrl}/courses/${courseId}/quizzes/${quizId}`);
  }

  /**
   * Create a new quiz with questions.
   */
  createQuiz(courseId: number, request: CreateQuizRequest): Observable<Quiz> {
    return this.http.post<Quiz>(`${this.apiUrl}/courses/${courseId}/quizzes`, request);
  }

  /**
   * Update an existing quiz.
   */
  updateQuiz(courseId: number, quizId: number, request: CreateQuizRequest): Observable<Quiz> {
    return this.http.put<Quiz>(`${this.apiUrl}/courses/${courseId}/quizzes/${quizId}`, request);
  }

  /**
   * Delete a quiz.
   */
  deleteQuiz(courseId: number, quizId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/courses/${courseId}/quizzes/${quizId}`);
  }

  /**
   * Submit a quiz attempt for grading.
   */
  submitAttempt(courseId: number, quizId: number, answers: QuizAnswerRequest[]): Observable<QuizAttemptResult> {
    return this.http.post<QuizAttemptResult>(
      `${this.apiUrl}/courses/${courseId}/quizzes/${quizId}/attempt`,
      answers
    );
  }

  /**
   * List all attempts for a quiz (teacher view).
   */
  getAttempts(courseId: number, quizId: number): Observable<QuizAttemptSummary[]> {
    return this.http.get<QuizAttemptSummary[]>(
      `${this.apiUrl}/courses/${courseId}/quizzes/${quizId}/attempts`
    );
  }

  /**
   * Grade a short answer question.
   */
  gradeShortAnswer(answerId: number, request: GradeShortAnswerRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/quizzes/answers/${answerId}/grade`, request);
  }
}
