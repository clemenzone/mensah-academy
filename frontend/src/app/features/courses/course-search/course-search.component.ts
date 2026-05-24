import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CourseService } from '@core/services/course.service';
import { Course, Page } from '@core/models/course.model';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';

@Component({
  selector: 'app-course-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PaginationComponent],
  template: `
    <div class="course-search">
      <div class="search-header">
        <h2>Search Courses</h2>
        <a routerLink="/courses" class="back-link">Back to Catalog</a>
      </div>

      <div class="search-form">
        <div class="search-input-wrapper">
          <input
            type="text"
            [(ngModel)]="query"
            (keyup.enter)="onSearch()"
            placeholder="Search by title or category..."
            class="search-input"
            aria-label="Search courses" />
          <button (click)="onSearch()" class="btn-search" [disabled]="!query.trim()">
            Search
          </button>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <p>Searching...</p>
      </div>

      <div class="error" *ngIf="error">
        <p>{{ error }}</p>
      </div>

      <div class="search-results" *ngIf="!loading && !error && hasSearched">
        <p class="results-count" *ngIf="courses.length > 0">
          Found {{ totalElements }} course{{ totalElements !== 1 ? 's' : '' }} matching "{{ lastQuery }}"
        </p>
        <p class="no-results" *ngIf="courses.length === 0">
          No courses found matching "{{ lastQuery }}". Try a different search term.
        </p>

        <div class="course-grid" *ngIf="courses.length > 0">
          <div *ngFor="let course of courses" class="course-card">
            <div class="course-card-body">
              <span class="course-category">{{ course.category }}</span>
              <h3 class="course-title">
                <a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
              </h3>
              <p class="course-description">{{ course.description | slice:0:100 }}{{ course.description && course.description.length > 100 ? '...' : '' }}</p>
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
          *ngIf="totalPages > 1"
          [currentPage]="currentPage"
          [totalPages]="totalPages"
          (pageChange)="onPageChange($event)">
        </app-pagination>
      </div>
    </div>
  `,
  styles: [`
    .course-search {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .search-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .search-header h2 {
      margin: 0;
      font-size: 1.75rem;
      color: #333;
    }

    .back-link {
      color: #3f51b5;
      text-decoration: none;
      font-size: 0.875rem;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .search-form {
      margin-bottom: 2rem;
    }

    .search-input-wrapper {
      display: flex;
      gap: 0.5rem;
      max-width: 600px;
    }

    .search-input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.2s;
    }

    .search-input:focus {
      border-color: #3f51b5;
    }

    .btn-search {
      padding: 0.75rem 1.5rem;
      background-color: #3f51b5;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .btn-search:hover:not(:disabled) {
      background-color: #303f9f;
    }

    .btn-search:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .loading, .error {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .error {
      color: #d32f2f;
    }

    .results-count {
      color: #666;
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
    }

    .no-results {
      text-align: center;
      padding: 3rem;
      color: #666;
      background: #fafafa;
      border-radius: 8px;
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
export class CourseSearchComponent {
  query = '';
  lastQuery = '';
  courses: Course[] = [];
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 9;
  loading = false;
  error: string | null = null;
  hasSearched = false;

  constructor(private courseService: CourseService) {}

  onSearch(): void {
    if (!this.query.trim()) {
      return;
    }
    this.currentPage = 0;
    this.lastQuery = this.query.trim();
    this.performSearch();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.performSearch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private performSearch(): void {
    this.loading = true;
    this.error = null;

    this.courseService.searchCourses(this.lastQuery, this.currentPage, this.pageSize).subscribe({
      next: (page: Page<Course>) => {
        this.courses = page.content;
        this.totalPages = page.totalPages;
        this.totalElements = page.totalElements;
        this.currentPage = page.number;
        this.loading = false;
        this.hasSearched = true;
      },
      error: () => {
        this.error = 'Search failed. Please try again.';
        this.loading = false;
        this.hasSearched = true;
      }
    });
  }
}
