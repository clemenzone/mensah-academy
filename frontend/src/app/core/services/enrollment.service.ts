import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { CheckoutSessionResponse, Enrollment, Transaction } from '../models/enrollment.model';
import { Page } from '../models/course.model';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
  private readonly enrollmentsUrl = `${environment.apiBaseUrl}/enrollments`;
  private readonly paymentsUrl = `${environment.apiBaseUrl}/payments`;

  constructor(private http: HttpClient) {}

  /**
   * Create a Stripe checkout session for course enrollment.
   */
  checkout(courseId: number): Observable<CheckoutSessionResponse> {
    return this.http.post<CheckoutSessionResponse>(`${this.enrollmentsUrl}/checkout`, { courseId });
  }

  /**
   * Get the current user's enrollments.
   */
  getMyEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentsUrl}/my-enrollments`);
  }

  /**
   * Get the current user's payment/transaction history.
   */
  getPaymentHistory(page: number = 0, size: number = 10): Observable<Page<Transaction>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Transaction>>(`${this.paymentsUrl}/history`, { params });
  }
}
