import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TeacherDashboardService } from '../../../core/services/teacher-dashboard.service';
import { TeacherDashboard, CourseStats, PendingSubmission } from '../../../core/models/teacher-dashboard.model';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="teacher-dashboard">
      <h1>Teacher Dashboard</h1>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading">
        <p>Loading dashboard...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-message">
        <p>{{ error }}</p>
        <button (click)="loadDashboard()" class="btn btn-retry">Retry</button>
      </div>

      <!-- Dashboard content -->
      <div *ngIf="!loading && !error && dashboard">
        <!-- Summary cards -->
        <div class="summary-row">
          <div class="summary-card">
            <span class="summary-value">{{ dashboard.totalEnrolledStudents }}</span>
            <span class="summary-label">Total Enrolled Students</span>
          </div>
          <div class="summary-card pending">
            <span class="summary-value">{{ dashboard.totalPendingSubmissions }}</span>
            <span class="summary-label">Pending Submissions</span>
          </div>
          <div class="summary-card pending">
            <span class="summary-value">{{ dashboard.totalPendingQuizReviews }}</span>
            <span class="summary-label">Pending Quiz Reviews</span>
          </div>
        </div>

        <!-- Course cards -->
        <h2>My Courses</h2>
        <div *ngIf="dashboard.courses.length === 0" class="empty-state">
          <p>You haven't created any courses yet.</p>
          <a routerLink="/teacher/courses/create" class="btn btn-primary">Create Course</a>
        </div>

        <div class="course-cards">
          <div *ngFor="let course of dashboard.courses" class="course-card">
            <div class="course-card-header">
              <h3>{{ course.courseTitle }}</h3>
              <span class="badge" [ngClass]="'badge-' + course.status.toLowerCase()">
                {{ course.status }}
              </span>
            </div>
            <div class="course-card-body">
              <p class="category">{{ course.category }}</p>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-value">{{ course.enrolledStudents }}</span>
                  <span class="stat-label">Students</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ course.totalLessons }}</span>
                  <span class="stat-label">Lessons</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ course.totalAssignments }}</span>
                  <span class="stat-label">Assignments</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ course.totalQuizzes }}</span>
                  <span class="stat-label">Quizzes</span>
                </div>
              </div>
              <div class="pending-items" *ngIf="course.pendingSubmissions > 0 || course.pendingQuizReviews > 0">
                <span *ngIf="course.pendingSubmissions > 0" class="pending-badge">
                  {{ course.pendingSubmissions }} pending submission{{ course.pendingSubmissions > 1 ? 's' : '' }}
                </span>
                <span *ngIf="course.pendingQuizReviews > 0" class="pending-badge">
                  {{ course.pendingQuizReviews }} pending review{{ course.pendingQuizReviews > 1 ? 's' : '' }}
                </span>
              </div>
            </div>
            <div class="course-card-actions">
              <a [routerLink]="['/teacher/courses', course.courseId, 'lessons']" class="btn btn-sm">Lessons</a>
              <a [routerLink]="['/teacher/courses', course.courseId, 'assignments']" class="btn btn-sm">Assignments</a>
              <a [routerLink]="['/teacher/courses', course.courseId, 'quizzes']" class="btn btn-sm">Quizzes</a>
              <a [routerLink]="['/teacher/courses', course.courseId, 'analytics']" class="btn btn-sm btn-secondary">Analytics</a>
            </div>
          </div>
        </div>

        <!-- Pending submissions section -->
        <div *ngIf="pendingSubmissions.length > 0" class="pending-section">
          <h2>Recent Pending Submissions</h2>
          <table class="submissions-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Assignment</th>
                <th>Course</th>
                <th>Submitted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let submission of pendingSubmissions.slice(0, 10)">
                <td>{{ submission.studentName }}</td>
                <td>{{ submission.assignmentTitle }}</td>
                <td>{{ submission.courseTitle }}</td>
                <td>{{ submission.submittedAt | date:'medium' }}</td>
                <td>
                  <a routerLink="/teacher/grading" class="btn btn-sm btn-primary">Grade</a>
                </td>
              </tr>
            </tbody>
          </table>
          <a *ngIf="pendingSubmissions.length > 10" routerLink="/teacher/grading" class="view-all-link">
            View all {{ pendingSubmissions.length }} pending submissions
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .teacher-dashboard {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      margin-bottom: 1.5rem;
      color: #1a1a2e;
    }

    .loading {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .error-message {
      text-align: center;
      padding: 2rem;
      color: #dc3545;
      background: #fff5f5;
      border-radius: 8px;
      border: 1px solid #ffcdd2;
    }

    .summary-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .summary-card {
      background: #fff;
      border-radius: 8px;
      padding: 1.5rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border-left: 4px solid #4caf50;
    }

    .summary-card.pending {
      border-left-color: #ff9800;
    }

    .summary-value {
      display: block;
      font-size: 2rem;
      font-weight: 700;
      color: #1a1a2e;
    }

    .summary-label {
      display: block;
      font-size: 0.875rem;
      color: #666;
      margin-top: 0.25rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .course-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .course-card {
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .course-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      background: #f8f9fa;
      border-bottom: 1px solid #eee;
    }

    .course-card-header h3 {
      margin: 0;
      font-size: 1.1rem;
      color: #1a1a2e;
    }

    .badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .badge-published {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .badge-draft {
      background: #fff3e0;
      color: #e65100;
    }

    .badge-unpublished {
      background: #fce4ec;
      color: #c62828;
    }

    .course-card-body {
      padding: 1.5rem;
    }

    .category {
      color: #666;
      font-size: 0.875rem;
      margin-bottom: 1rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-value {
      display: block;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a1a2e;
    }

    .stat-label {
      display: block;
      font-size: 0.75rem;
      color: #888;
    }

    .pending-items {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .pending-badge {
      background: #fff3e0;
      color: #e65100;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .course-card-actions {
      display: flex;
      gap: 0.5rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid #eee;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-block;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid #ddd;
      background: #fff;
      color: #333;
      transition: background 0.2s;
    }

    .btn:hover {
      background: #f5f5f5;
    }

    .btn-sm {
      padding: 0.375rem 0.75rem;
      font-size: 0.8rem;
    }

    .btn-primary {
      background: #1a73e8;
      color: #fff;
      border-color: #1a73e8;
    }

    .btn-primary:hover {
      background: #1557b0;
    }

    .btn-secondary {
      background: #6c757d;
      color: #fff;
      border-color: #6c757d;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    .btn-retry {
      margin-top: 1rem;
      background: #dc3545;
      color: #fff;
      border-color: #dc3545;
    }

    .pending-section {
      margin-top: 2rem;
    }

    .submissions-table {
      width: 100%;
      border-collapse: collapse;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .submissions-table th,
    .submissions-table td {
      padding: 0.75rem 1rem;
      text-align: left;
      border-bottom: 1px solid #eee;
    }

    .submissions-table th {
      background: #f8f9fa;
      font-weight: 600;
      font-size: 0.875rem;
      color: #555;
    }

    .submissions-table td {
      font-size: 0.875rem;
    }

    .view-all-link {
      display: block;
      text-align: center;
      margin-top: 1rem;
      color: #1a73e8;
      text-decoration: none;
      font-size: 0.875rem;
    }

    .view-all-link:hover {
      text-decoration: underline;
    }
  `]
})
export class TeacherDashboardComponent implements OnInit {
  dashboard: TeacherDashboard | null = null;
  pendingSubmissions: PendingSubmission[] = [];
  loading = true;
  error: string | null = null;

  constructor(private teacherDashboardService: TeacherDashboardService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = null;

    this.teacherDashboardService.getDashboard().subscribe({
      next: (data) => {
        this.dashboard = data;
        this.loading = false;
        this.loadPendingSubmissions();
      },
      error: (err) => {
        this.error = 'Failed to load dashboard. Please try again.';
        this.loading = false;
      }
    });
  }

  private loadPendingSubmissions(): void {
    this.teacherDashboardService.getPendingSubmissions().subscribe({
      next: (submissions) => {
        this.pendingSubmissions = submissions;
      },
      error: () => {
        // Non-critical: dashboard still shows without pending submissions list
        this.pendingSubmissions = [];
      }
    });
  }
}
