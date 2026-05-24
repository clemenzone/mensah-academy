import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../../core/services/progress.service';
import { CourseProgress } from '../../../core/models/progress.model';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ProgressBarComponent],
  template: `
    <div class="student-dashboard">
      <h2>My Dashboard</h2>
      <p class="subtitle">Track your learning progress across all enrolled courses.</p>

      <div class="loading" *ngIf="loading">Loading progress...</div>
      <div class="error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <div class="no-courses" *ngIf="!loading && !errorMessage && courseProgress.length === 0">
        <p>You are not enrolled in any courses yet.</p>
        <a routerLink="/courses" class="btn-browse">Browse Courses</a>
      </div>

      <div class="progress-grid" *ngIf="courseProgress.length > 0">
        <div class="course-card" *ngFor="let course of courseProgress">
          <div class="course-header">
            <h3 class="course-title">{{ course.courseTitle }}</h3>
            <span class="completion-badge" [class.complete]="course.completionPercentage >= 100">
              {{ course.completionPercentage | number:'1.0-0' }}%
            </span>
          </div>
          <app-progress-bar
            [value]="course.completionPercentage"
            [showLabel]="false"
            [height]="12">
          </app-progress-bar>
          <div class="course-meta">
            <span class="items-count">{{ course.completedItems }} / {{ course.totalItems }} items completed</span>
            <a [routerLink]="['/student/progress', course.courseId]" class="view-details">View Details</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .student-dashboard {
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
    .progress-grid {
      display: grid;
      gap: 1.25rem;
    }
    .course-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.25rem;
      transition: box-shadow 0.2s;
    }
    .course-card:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .course-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .course-title {
      margin: 0;
      font-size: 1.1rem;
      color: #333;
    }
    .completion-badge {
      font-size: 0.875rem;
      font-weight: 600;
      color: #3f51b5;
      background: #e8eaf6;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
    }
    .completion-badge.complete {
      color: #2e7d32;
      background: #e8f5e9;
    }
    .course-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.75rem;
    }
    .items-count {
      font-size: 0.85rem;
      color: #666;
    }
    .view-details {
      font-size: 0.85rem;
      color: #3f51b5;
      text-decoration: none;
      font-weight: 500;
    }
    .view-details:hover {
      text-decoration: underline;
    }
  `]
})
export class DashboardComponent implements OnInit {
  courseProgress: CourseProgress[] = [];
  loading = false;
  errorMessage = '';

  constructor(private progressService: ProgressService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';
    this.progressService.getDashboardProgress().subscribe({
      next: (progress) => {
        this.courseProgress = progress;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load progress data. Please try again.';
        this.loading = false;
      }
    });
  }
}
