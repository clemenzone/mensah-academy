import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { User } from '../models/user.model';
import { Course, Page } from '../models/course.model';
import { Transaction } from '../models/enrollment.model';

export interface ChangeRoleRequest {
  role: string;
}

export interface CreateTeacherRequest {
  email: string;
  fullName: string;
}

export interface AdminTransaction extends Transaction {
  userId: number;
  userName: string;
  courseId: number;
  stripePaymentIntentId: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly usersUrl = `${environment.apiBaseUrl}/users`;
  private readonly coursesUrl = `${environment.apiBaseUrl}/courses`;
  private readonly paymentsUrl = `${environment.apiBaseUrl}/payments`;

  constructor(private http: HttpClient) {}

  // ─── User Management ───────────────────────────────────────────────

  /**
   * Search users by name or email with pagination.
   */
  searchUsers(query: string = '', page: number = 0, size: number = 10): Observable<Page<User>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (query) {
      params = params.set('query', query);
    }
    return this.http.get<Page<User>>(this.usersUrl, { params });
  }

  /**
   * Change a user's role.
   */
  changeUserRole(userId: number, role: string): Observable<User> {
    return this.http.put<User>(`${this.usersUrl}/${userId}/role`, { role } as ChangeRoleRequest);
  }

  /**
   * Suspend a user account.
   */
  suspendUser(userId: number): Observable<void> {
    return this.http.put<void>(`${this.usersUrl}/${userId}/suspend`, {});
  }

  /**
   * Reactivate a suspended user account.
   */
  reactivateUser(userId: number): Observable<void> {
    return this.http.put<void>(`${this.usersUrl}/${userId}/reactivate`, {});
  }

  /**
   * Create a teacher account and send invitation email.
   */
  inviteTeacher(request: CreateTeacherRequest): Observable<User> {
    return this.http.post<User>(`${this.usersUrl}/invite-teacher`, request);
  }

  // ─── Course Oversight ──────────────────────────────────────────────

  /**
   * List all courses (admin view) with pagination.
   */
  listAllCourses(page: number = 0, size: number = 10): Observable<Page<Course>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Course>>(`${this.coursesUrl}/admin`, { params });
  }

  /**
   * Unpublish a course.
   */
  unpublishCourse(courseId: number): Observable<void> {
    return this.http.put<void>(`${this.coursesUrl}/${courseId}/unpublish`, {});
  }

  // ─── Payment Management ────────────────────────────────────────────

  /**
   * Get all transactions with optional filters.
   */
  getTransactions(
    filters: {
      userId?: number;
      courseId?: number;
      status?: string;
      startDate?: string;
      endDate?: string;
    } = {},
    page: number = 0,
    size: number = 10
  ): Observable<Page<AdminTransaction>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (filters.userId) {
      params = params.set('userId', filters.userId.toString());
    }
    if (filters.courseId) {
      params = params.set('courseId', filters.courseId.toString());
    }
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.startDate) {
      params = params.set('startDate', filters.startDate);
    }
    if (filters.endDate) {
      params = params.set('endDate', filters.endDate);
    }

    return this.http.get<Page<AdminTransaction>>(this.paymentsUrl, { params });
  }
}
