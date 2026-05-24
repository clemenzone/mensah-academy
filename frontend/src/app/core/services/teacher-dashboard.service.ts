import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import {
  TeacherDashboard,
  CourseStats,
  PendingSubmission,
  CourseAnalytics
} from '../models/teacher-dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class TeacherDashboardService {
  private readonly apiUrl = `${environment.apiBaseUrl}/teacher`;

  constructor(private http: HttpClient) {}

  /**
   * Get the teacher dashboard summary with all courses and aggregate counts.
   */
  getDashboard(): Observable<TeacherDashboard> {
    return this.http.get<TeacherDashboard>(`${this.apiUrl}/dashboard`);
  }

  /**
   * Get detailed statistics for a specific course.
   */
  getCourseStats(courseId: number): Observable<CourseStats> {
    return this.http.get<CourseStats>(`${this.apiUrl}/courses/${courseId}/stats`);
  }

  /**
   * Get all pending assignment submissions across the teacher's courses.
   */
  getPendingSubmissions(): Observable<PendingSubmission[]> {
    return this.http.get<PendingSubmission[]>(`${this.apiUrl}/pending-submissions`);
  }

  /**
   * Get analytics for a specific course (quiz scores, completion rates).
   */
  getCourseAnalytics(courseId: number): Observable<CourseAnalytics> {
    return this.http.get<CourseAnalytics>(`${this.apiUrl}/courses/${courseId}/analytics`);
  }
}
