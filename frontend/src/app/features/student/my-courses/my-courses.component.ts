import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnrollmentService } from '../../../core/services/enrollment.service';
import { Enrollment } from '../../../core/models/enrollment.model';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="my-courses">
      <h2>My Courses</h2>
      <p class="subtitle">Courses you are currently enrolled in.</p>

      <div class="loading" *ngIf="loading">Loading courses...</div>
      <div class="error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <div class="no-courses" *ngIf="!loading && !errorMessage && enrollments.length === 0">
        <p>You haven't enrolled in any courses yet.</p>
        <a routerLink="/courses" class="btn-browse">Browse Courses</a>
      </div>

      <div class="courses-list" *ngIf="enrollments.length > 0">
        <div class="course-item" *ngFor="let enrollment of enrollments">
          <div class="course-info">
            <h3 class="course-title">{{ enrollment.courseTitle }}</h3>
            <span class="enrollment-date">
              Enrolled on {{ enrollment.enrolledAt | date:'mediumDate' }}
            </span>
          </div>
          <div class="course-actions">
            <a [routerLink]="['/courses', enrollment.courseId, 'player']" class="btn-continue">
              Continue Learning
            </a>
            <a [routerLink]="['/student/progress', enrollment.courseId]" class="btn-progress">
              View Progress
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .my-courses {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }
    h2 {
      margin: 0 0 0.25rem;
      color: #333;
    }
    .subtitle {
      color: #666;
      margin-bottom: 2rem;
    }
    .loading, .error {
      padding: 1rem;
      text-align: center;
    }
    .error {
      color: #d32f2f;
    }
    .no-courses {
      text-align: center;
      padding: 3rem 1rem;
      background: #f5f5f5;
      border-radius: 8px;
    }
    .no-courses p {
      color: #666;
      margin-bottom: 1rem;
    }
    .btn-browse {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: #3f51b5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
    }
    .btn-browse:hover {
      background: #303f9f;
    }
    .courses-list {
      display: grid;
      gap: 1rem;
    }
    .course-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.25rem;
      transition: box-shadow 0.2s;
    }
    .course-item:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .course-info {
      flex: 1;
    }
    .course-title {
      margin: 0 0 0.25rem;
      font-size: 1.1rem;
      color: #333;
    }
    .enrollment-date {
      font-size: 0.85rem;
      color: #888;
    }
    .course-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .btn-continue {
      padding: 0.5rem 1rem;
      background: #3f51b5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.85rem;
    }
    .btn-continue:hover {
      background: #303f9f;
    }
    .btn-progress {
      padding: 0.5rem 1rem;
      border: 1px solid #3f51b5;
      color: #3f51b5;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.85rem;
    }
    .btn-progress:hover {
      background: #e8eaf6;
    }
    @media (max-width: 600px) {
      .course-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
    }
  `]
})
export class MyCoursesComponent implements OnInit {
  enrollments: Enrollment[] = [];
  loading = false;
  errorMessage = '';

  constructor(private enrollmentService: EnrollmentService) {}

  ngOnInit(): void {
    this.loadEnrollments();
  }

  private loadEnrollments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.enrollmentService.getMyEnrollments().subscribe({
      next: (enrollments) => {
        this.enrollments = enrollments;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load your courses. Please try again.';
        this.loading = false;
      }
    });
  }
}
