import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CourseService } from '@core/services/course.service';
import { Course, Page } from '@core/models/course.model';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';

@Component({
  selector: 'app-course-catalog',
  standalone: true,
  imports: [CommonModule, RouterModule, PaginationComponent],
  template: `
    <div class="course-catalog">
      <div class="catalog-header">
        <h2>Course Catalog</h2>
        <a routerLink="/courses/search" class="search-link">
          Search Courses
        </a>
      </div>

      <div class="loading" *ngIf="loading">
        <p>Loading courses...</p>
      </div>

      <div class="error" *ngIf="error">
        <p>{{ error }}</p>
        <button (click)="loadCourses()" class="btn-retry">Retry</button>
      </div>

      <div class="course-grid" *ngIf="!loading && !error">
        <div *ngIf="courses.length === 0" class="empty-state">
          <p>No courses available at the moment.</p>
        </div>

        <div *ngFor="let course of courses" class="course-card">
          <div class="course-card-body">
            <span class="course-category">{{ course.category }}</span>
            <h3 class="course-title">
              <a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
            </h3>
            <p class="course-description">{{ course.description | slice:0:120 }}{{ course.description && course.description.length > 120 ? '...' : '' }}</p>
            <div class="course-meta">
              <span class="course-teacher">By {{ course.teacherName }}</span>
              <span class="course-price">{{ course.price | currency }}</span>
            </div>
          </div>
          <div class="course-card-footer">
            <a [routerLink]="['/courses', course.id]" class="btn-view">View Course</a>
          </div>
        </div>
      </div>

      <app-pagination
        *ngIf="!loading && !error && totalPages > 1"
        [currentPage]="currentPage"
        [totalPages]="totalPages"
        (pageChange)="onPageChange($event)">
      </app-pagination>
    </div>
  `,
  styles: [`
    .course-catalog {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .catalog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .catalog-header h2 {
      margin: 0;
      font-size: 1.75rem;
      color: #333;
    }

    .search-link {
      padding: 0.5rem 1rem;
      background-color: #3f51b5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.875rem;
      transition: background-color 0.2s;
    }

    .search-link:hover {
      background-color: #303f9f;
    }

    .loading, .error, .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .error {
      color: #d32f2f;
    }

    .btn-retry {
      margin-top: 1rem;
      padding: 0.5rem 1rem;
      background-color: #3f51b5;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }

    .course-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .course-card {
      display: flex;
      flex-direction: column;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      transition: box-shadow 0.2s;
      background: white;
    }

    .course-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .course-card-body {
      padding: 1.25rem;
      flex: 1;
    }

    .course-category {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      background-color: #e8eaf6;
      color: #3f51b5;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      margin-bottom: 0.75rem;
    }

    .course-title {
      margin: 0 0 0.5rem;
      font-size: 1.125rem;
    }

    .course-title a {
      color: #333;
      text-decoration: none;
    }

    .course-title a:hover {
      color: #3f51b5;
    }

    .course-description {
      color: #666;
      font-size: 0.875rem;
      line-height: 1.5;
      margin: 0 0 1rem;
    }

    .course-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.875rem;
    }

    .course-teacher {
      color: #666;
    }

    .course-price {
      font-weight: 600;
      color: #2e7d32;
    }

    .course-card-footer {
      padding: 0.75rem 1.25rem;
      border-top: 1px solid #e0e0e0;
      background-color: #fafafa;
    }

    .btn-view {
      display: block;
      text-align: center;
      padding: 0.5rem;
      background-color: #3f51b5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.875rem;
      transition: background-color 0.2s;
    }

    .btn-view:hover {
      background-color: #303f9f;
    }
  `]
})
export class CourseCatalogComponent implements OnInit {
  courses: Course[] = [];
  currentPage = 0;
  totalPages = 0;
  pageSize = 9;
  loading = false;
  error: string | null = null;

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.error = null;

    this.courseService.listCourses(this.currentPage, this.pageSize).subscribe({
      next: (page: Page<Course>) => {
        this.courses = page.content;
        this.totalPages = page.totalPages;
        this.currentPage = page.number;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load courses. Please try again.';
        this.loading = false;
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadCourses();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
