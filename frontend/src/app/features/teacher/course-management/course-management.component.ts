import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../core/services/course.service';
import { Course, CourseStatus } from '../../../core/models/course.model';

@Component({
  selector: 'app-course-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="course-management">
      <div class="header">
        <h1>My Courses</h1>
        <a routerLink="/teacher/courses/create" class="btn btn-primary" *ngIf="!showCreateForm">
          + New Course
        </a>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading">
        <p>Loading courses...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-message">
        <p>{{ error }}</p>
        <button (click)="loadCourses()" class="btn btn-retry">Retry</button>
      </div>

      <!-- Course list -->
      <div *ngIf="!loading && !error" class="courses-list">
        <div *ngIf="courses.length === 0" class="empty-state">
          <p>You haven't created any courses yet. Get started by creating your first course.</p>
        </div>

        <div *ngFor="let course of courses" class="course-item">
          <div class="course-info">
            <div class="course-title-row">
              <h3>{{ course.title }}</h3>
              <span class="badge" [ngClass]="'badge-' + course.status.toLowerCase()">
                {{ course.status }}
              </span>
            </div>
            <p class="course-description">{{ course.description }}</p>
            <div class="course-meta">
              <span class="meta-item">Category: {{ course.category }}</span>
              <span class="meta-item">Price: {{ course.price | currency }}</span>
              <span class="meta-item">Created: {{ course.createdAt | date:'mediumDate' }}</span>
            </div>
          </div>
          <div class="course-actions">
            <h4>Manage Content</h4>
            <div class="action-links">
              <a [routerLink]="['/teacher/courses', course.id, 'lessons']" class="action-link">
                <span class="action-icon">📹</span>
                <span>Video Lessons</span>
              </a>
              <a [routerLink]="['/teacher/courses', course.id, 'assignments']" class="action-link">
                <span class="action-icon">📝</span>
                <span>Assignments</span>
              </a>
              <a [routerLink]="['/teacher/courses', course.id, 'quizzes']" class="action-link">
                <span class="action-icon">❓</span>
                <span>Quizzes</span>
              </a>
              <a [routerLink]="['/teacher/courses', course.id, 'analytics']" class="action-link">
                <span class="action-icon">📊</span>
                <span>Analytics</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .course-management {
      padding: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    h1 {
      margin: 0;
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

    .empty-state {
      text-align: center;
      padding: 3rem;
      background: #f8f9fa;
      border-radius: 8px;
      color: #666;
    }

    .courses-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .course-item {
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .course-info {
      padding: 1.5rem;
      border-bottom: 1px solid #eee;
    }

    .course-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .course-title-row h3 {
      margin: 0;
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

    .course-description {
      color: #555;
      font-size: 0.9rem;
      margin-bottom: 0.75rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .course-meta {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .meta-item {
      font-size: 0.8rem;
      color: #888;
    }

    .course-actions {
      padding: 1rem 1.5rem;
      background: #fafafa;
    }

    .course-actions h4 {
      margin: 0 0 0.75rem 0;
      font-size: 0.85rem;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .action-links {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .action-link {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: #fff;
      border: 1px solid #ddd;
      border-radius: 6px;
      text-decoration: none;
      color: #333;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .action-link:hover {
      background: #e3f2fd;
      border-color: #1a73e8;
      color: #1a73e8;
    }

    .action-icon {
      font-size: 1.1rem;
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

    .btn-primary {
      background: #1a73e8;
      color: #fff;
      border-color: #1a73e8;
    }

    .btn-primary:hover {
      background: #1557b0;
    }

    .btn-retry {
      margin-top: 1rem;
      background: #dc3545;
      color: #fff;
      border-color: #dc3545;
    }
  `]
})
export class CourseManagementComponent implements OnInit {
  courses: Course[] = [];
  loading = true;
  error: string | null = null;
  showCreateForm = false;

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.error = null;

    this.courseService.getTeacherCourses().subscribe({
      next: (courses) => {
        this.courses = courses;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load courses. Please try again.';
        this.loading = false;
      }
    });
  }
}
