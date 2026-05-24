import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { Course, CourseStatus, Page } from '../../../core/models/course.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-course-oversight',
  standalone: true,
  imports: [CommonModule, PaginationComponent, LoadingSpinnerComponent],
  template: `
    <div class="course-oversight">
      <header class="page-header">
        <h2>Course Oversight</h2>
        <p class="subtitle">Monitor and manage all platform courses</p>
      </header>

      <!-- Loading State -->
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <!-- Error State -->
      <div class="error-message" *ngIf="error">{{ error }}</div>

      <!-- Courses Table -->
      <div class="table-container" *ngIf="!loading && coursesPage">
        <table class="data-table" aria-label="Courses table">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Teacher</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let course of coursesPage.content">
              <td class="course-title">{{ course.title }}</td>
              <td>{{ course.teacherName }}</td>
              <td>{{ course.category }}</td>
              <td>{{ course.price | currency }}</td>
              <td>
                <span class="status-badge" [ngClass]="getStatusClass(course.status)">
                  {{ course.status }}
                </span>
              </td>
              <td class="actions-cell">
                <button
                  *ngIf="course.status === 'PUBLISHED'"
                  class="btn btn-warning btn-sm"
                  (click)="unpublishCourse(course)"
                  [attr.aria-label]="'Unpublish ' + course.title">
                  Unpublish
                </button>
                <span *ngIf="course.status !== 'PUBLISHED'" class="no-action">—</span>
              </td>
            </tr>
            <tr *ngIf="coursesPage.content.length === 0">
              <td colspan="6" class="empty-state">No courses found.</td>
            </tr>
          </tbody>
        </table>

        <app-pagination
          [currentPage]="coursesPage.number"
          [totalPages]="coursesPage.totalPages"
          (pageChange)="onPageChange($event)">
        </app-pagination>
      </div>
    </div>
  `,
  styles: [`
    .course-oversight {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 1.5rem;
    }

    .page-header h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.25rem;
    }

    .subtitle {
      color: #666;
      font-size: 0.875rem;
      margin: 0;
    }

    .table-container {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    .data-table th {
      background: #f8f9fa;
      padding: 0.75rem 1rem;
      text-align: left;
      font-size: 0.8125rem;
      font-weight: 600;
      color: #555;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #e0e0e0;
    }

    .data-table td {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f0f0f0;
      font-size: 0.875rem;
    }

    .data-table tr:hover {
      background: #fafafa;
    }

    .course-title {
      font-weight: 500;
      max-width: 250px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: capitalize;
    }

    .status-published {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-draft {
      background: #fff3e0;
      color: #e65100;
    }

    .status-unpublished {
      background: #ffebee;
      color: #c62828;
    }

    .actions-cell {
      white-space: nowrap;
    }

    .no-action {
      color: #999;
    }

    .empty-state {
      text-align: center;
      color: #999;
      padding: 2rem !important;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      font-size: 0.875rem;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.2s;
    }

    .btn-sm {
      padding: 0.25rem 0.75rem;
      font-size: 0.8125rem;
    }

    .btn-warning {
      background: #ff9800;
      color: white;
    }

    .btn-warning:hover {
      background: #f57c00;
    }

    .error-message {
      color: #c62828;
      font-size: 0.875rem;
      margin-bottom: 1rem;
    }
  `]
})
export class CourseOversightComponent implements OnInit {
  coursesPage: Page<Course> | null = null;
  loading = false;
  error = '';

  private currentPage = 0;
  private pageSize = 10;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadCourses();
  }

  unpublishCourse(course: Course): void {
    if (!confirm(`Are you sure you want to unpublish "${course.title}"?`)) {
      return;
    }

    this.adminService.unpublishCourse(course.id).subscribe({
      next: () => {
        course.status = CourseStatus.UNPUBLISHED;
      },
      error: () => {
        this.error = 'Failed to unpublish course. Please try again.';
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PUBLISHED': return 'status-published';
      case 'DRAFT': return 'status-draft';
      case 'UNPUBLISHED': return 'status-unpublished';
      default: return '';
    }
  }

  private loadCourses(): void {
    this.loading = true;
    this.error = '';

    this.adminService.listAllCourses(this.currentPage, this.pageSize).subscribe({
      next: (page) => {
        this.coursesPage = page;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load courses. Please try again.';
        this.loading = false;
      }
    });
  }
}
