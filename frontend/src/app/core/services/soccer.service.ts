import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { SoccerProgram, SoccerEnrollment, SoccerEnrollmentRequest } from '../models/soccer.model';
import { CheckoutSessionResponse } from '../models/enrollment.model';

@Injectable({
  providedIn: 'root'
})
export class SoccerService {
  private readonly apiUrl = `${environment.apiBaseUrl}/soccer`;

  constructor(private http: HttpClient) {}

  /**
   * List all available soccer programs (public).
   */
  getPrograms(): Observable<SoccerProgram[]> {
    return this.http.get<SoccerProgram[]>(`${this.apiUrl}/programs`);
  }

  /**
   * Get a specific soccer program by ID (public).
   */
  getProgram(id: number): Observable<SoccerProgram> {
    return this.http.get<SoccerProgram>(`${this.apiUrl}/programs/${id}`);
  }

  /**
   * Create a new soccer program (admin only).
   */
  createProgram(program: Partial<SoccerProgram>): Observable<SoccerProgram> {
    return this.http.post<SoccerProgram>(`${this.apiUrl}/programs`, program);
  }

  /**
   * Update an existing soccer program (admin only).
   */
  updateProgram(id: number, program: Partial<SoccerProgram>): Observable<SoccerProgram> {
    return this.http.put<SoccerProgram>(`${this.apiUrl}/programs/${id}`, program);
  }

  /**
   * Delete a soccer program (admin only).
   */
  deleteProgram(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/programs/${id}`);
  }

  /**
   * Submit enrollment for a soccer program and initiate Stripe checkout.
   */
  enroll(request: SoccerEnrollmentRequest): Observable<CheckoutSessionResponse> {
    return this.http.post<CheckoutSessionResponse>(`${this.apiUrl}/enroll`, request);
  }

  /**
   * Get the authenticated parent's soccer enrollments.
   */
  getMyEnrollments(): Observable<SoccerEnrollment[]> {
    return this.http.get<SoccerEnrollment[]>(`${this.apiUrl}/my-enrollments`);
  }
}
