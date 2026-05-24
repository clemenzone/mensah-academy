import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { CourseProgress, GradesSummary, VideoWatchedRequest } from '../models/progress.model';

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private readonly baseUrl = `${environment.apiBaseUrl}/progress`;

  constructor(private http: HttpClient) {}

  /**
   * Get progress summary for all enrolled courses (dashboard view).
   */
  getDashboardProgress(): Observable<CourseProgress[]> {
    return this.http.get<CourseProgress[]>(`${this.baseUrl}/dashboard`);
  }

  /**
   * Get detailed progress for a specific course.
   */
  getCourseProgress(courseId: number): Observable<CourseProgress> {
    return this.http.get<CourseProgress>(`${this.baseUrl}/courses/${courseId}`);
  }

  /**
   * Report video watch progress. Marks lesson complete if >= 90%.
   */
  reportVideoWatched(request: VideoWatchedRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/video-watched`, request);
  }

  /**
   * Get grades summary for a specific course.
   */
  getGradesSummary(courseId: number): Observable<GradesSummary> {
    return this.http.get<GradesSummary>(`${this.baseUrl}/grades/${courseId}`);
  }
}
