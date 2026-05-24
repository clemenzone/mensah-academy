import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CourseService } from '../../../core/services/course.service';
import { VideoLesson, LessonStatus } from '../../../core/models/course.model';
import { environment } from '@environments/environment';

interface CreateLessonForm {
  title: string;
  description: string;
}

@Component({
  selector: 'app-lesson-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="lesson-management">
      <div class="header">
        <div>
          <a routerLink="/teacher/courses" class="back-link">&larr; Back to Courses</a>
          <h1>Lesson Management</h1>
        </div>
        <button (click)="showCreateForm = !showCreateForm" class="btn btn-primary">
          {{ showCreateForm ? 'Cancel' : '+ Add Lesson' }}
        </button>
      </div>

      <!-- Create lesson form -->
      <div *ngIf="showCreateForm" class="create-form">
        <h3>New Lesson</h3>
        <div class="form-group">
          <label for="title">Title</label>
          <input id="title" type="text" [(ngModel)]="newLesson.title" placeholder="Lesson title" class="form-input" />
        </div>
        <div class="form-group">
          <label for="description">Description</label>
          <textarea id="description" [(ngModel)]="newLesson.description" placeholder="Lesson description" class="form-input" rows="3"></textarea>
        </div>
        <div class="form-group">
          <label for="video">Video File</label>
          <input id="video" type="file" (change)="onFileSelected($event)" accept="video/*" class="form-input-file" />
          <p *ngIf="selectedFile" class="file-info">Selected: {{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})</p>
        </div>
        <div class="form-actions">
          <button (click)="createLesson()" [disabled]="!newLesson.title || uploading" class="btn btn-primary">
            {{ uploading ? 'Uploading...' : 'Create Lesson' }}
          </button>
        </div>
        <div *ngIf="uploadError" class="error-inline">{{ uploadError }}</div>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading">
        <p>Loading lessons...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-message">
        <p>{{ error }}</p>
        <button (click)="loadLessons()" class="btn btn-retry">Retry</button>
      </div>

      <!-- Lessons list -->
      <div *ngIf="!loading && !error" class="lessons-list">
        <div *ngIf="lessons.length === 0 && !showCreateForm" class="empty-state">
          <p>No lessons yet. Add your first lesson to get started.</p>
        </div>

        <div class="reorder-hint" *ngIf="lessons.length > 1">
          <p>Drag lessons to reorder, or use the arrow buttons.</p>
        </div>

        <div *ngFor="let lesson of lessons; let i = index; let first = first; let last = last" class="lesson-item">
          <div class="lesson-order">
            <span class="order-number">{{ lesson.orderPosition }}</span>
            <div class="order-buttons">
              <button
                (click)="moveLesson(i, -1)"
                [disabled]="first || reordering"
                class="btn-arrow"
                title="Move up"
                aria-label="Move lesson up">
                ▲
              </button>
              <button
                (click)="moveLesson(i, 1)"
                [disabled]="last || reordering"
                class="btn-arrow"
                title="Move down"
                aria-label="Move lesson down">
                ▼
              </button>
            </div>
          </div>
          <div class="lesson-content">
            <div class="lesson-title-row">
              <h3>{{ lesson.title }}</h3>
              <span class="badge" [ngClass]="'badge-' + lesson.status.toLowerCase()">
                {{ lesson.status }}
              </span>
            </div>
            <p *ngIf="lesson.description" class="lesson-description">{{ lesson.description }}</p>
            <div class="lesson-meta">
              <span *ngIf="lesson.durationSeconds" class="meta-item">
                Duration: {{ formatDuration(lesson.durationSeconds) }}
              </span>
              <span *ngIf="lesson.videoUrl" class="meta-item video-ready">Video uploaded</span>
              <span *ngIf="!lesson.videoUrl" class="meta-item video-pending">No video</span>
            </div>
          </div>
          <div class="lesson-actions">
            <button (click)="deleteLesson(lesson)" class="btn btn-sm btn-danger" title="Delete lesson">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .lesson-management {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
    }

    .back-link {
      display: inline-block;
      color: #1a73e8;
      text-decoration: none;
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    h1 {
      margin: 0;
      color: #1a1a2e;
    }

    .create-form {
      background: #fff;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border: 1px solid #e3f2fd;
    }

    .create-form h3 {
      margin: 0 0 1rem 0;
      color: #1a1a2e;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 500;
      color: #333;
      margin-bottom: 0.25rem;
    }

    .form-input {
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.9rem;
      box-sizing: border-box;
    }

    .form-input:focus {
      outline: none;
      border-color: #1a73e8;
      box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
    }

    .form-input-file {
      font-size: 0.875rem;
    }

    .file-info {
      font-size: 0.8rem;
      color: #666;
      margin-top: 0.25rem;
    }

    .form-actions {
      margin-top: 1rem;
    }

    .error-inline {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.5rem;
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

    .reorder-hint {
      margin-bottom: 1rem;
    }

    .reorder-hint p {
      font-size: 0.8rem;
      color: #888;
      margin: 0;
    }

    .lessons-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .lesson-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      background: #fff;
      border-radius: 8px;
      padding: 1rem 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      border: 1px solid #eee;
    }

    .lesson-order {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      min-width: 40px;
    }

    .order-number {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1a73e8;
    }

    .order-buttons {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .btn-arrow {
      background: none;
      border: 1px solid #ddd;
      border-radius: 3px;
      cursor: pointer;
      font-size: 0.6rem;
      padding: 2px 6px;
      color: #666;
      line-height: 1;
    }

    .btn-arrow:hover:not(:disabled) {
      background: #e3f2fd;
      border-color: #1a73e8;
      color: #1a73e8;
    }

    .btn-arrow:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .lesson-content {
      flex: 1;
    }

    .lesson-title-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.25rem;
    }

    .lesson-title-row h3 {
      margin: 0;
      font-size: 1rem;
      color: #1a1a2e;
    }

    .badge {
      padding: 0.2rem 0.5rem;
      border-radius: 10px;
      font-size: 0.7rem;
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

    .lesson-description {
      font-size: 0.85rem;
      color: #555;
      margin: 0.25rem 0;
    }

    .lesson-meta {
      display: flex;
      gap: 1rem;
      margin-top: 0.25rem;
    }

    .meta-item {
      font-size: 0.75rem;
      color: #888;
    }

    .video-ready {
      color: #2e7d32;
    }

    .video-pending {
      color: #e65100;
    }

    .lesson-actions {
      display: flex;
      gap: 0.5rem;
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

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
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

    .btn-primary:hover:not(:disabled) {
      background: #1557b0;
    }

    .btn-danger {
      background: #fff;
      color: #dc3545;
      border-color: #dc3545;
    }

    .btn-danger:hover {
      background: #dc3545;
      color: #fff;
    }

    .btn-retry {
      margin-top: 1rem;
      background: #dc3545;
      color: #fff;
      border-color: #dc3545;
    }
  `]
})
export class LessonManagementComponent implements OnInit {
  courseId!: number;
  lessons: VideoLesson[] = [];
  loading = true;
  error: string | null = null;
  showCreateForm = false;
  uploading = false;
  uploadError: string | null = null;
  reordering = false;
  selectedFile: File | null = null;

  newLesson: CreateLessonForm = {
    title: '',
    description: ''
  };

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadLessons();
  }

  loadLessons(): void {
    this.loading = true;
    this.error = null;

    this.courseService.getCourseLessons(this.courseId).subscribe({
      next: (lessons) => {
        this.lessons = lessons.sort((a, b) => a.orderPosition - b.orderPosition);
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load lessons. Please try again.';
        this.loading = false;
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  createLesson(): void {
    if (!this.newLesson.title) return;

    this.uploading = true;
    this.uploadError = null;

    const apiUrl = `${environment.apiBaseUrl}/courses/${this.courseId}/lessons`;

    if (this.selectedFile) {
      // Upload with video file
      const formData = new FormData();
      formData.append('title', this.newLesson.title);
      formData.append('description', this.newLesson.description);
      formData.append('file', this.selectedFile);

      this.http.post<VideoLesson>(`${environment.apiBaseUrl}/courses/${this.courseId}/lessons/upload`, formData).subscribe({
        next: () => {
          this.uploading = false;
          this.resetForm();
          this.loadLessons();
        },
        error: (err) => {
          this.uploading = false;
          this.uploadError = err.error?.message || 'Video upload failed. The lesson has been saved in draft state.';
          this.loadLessons();
        }
      });
    } else {
      // Create lesson without video
      const request = {
        title: this.newLesson.title,
        description: this.newLesson.description
      };

      this.http.post<VideoLesson>(apiUrl, request).subscribe({
        next: () => {
          this.uploading = false;
          this.resetForm();
          this.loadLessons();
        },
        error: (err) => {
          this.uploading = false;
          this.uploadError = err.error?.message || 'Failed to create lesson.';
        }
      });
    }
  }

  moveLesson(index: number, direction: number): void {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= this.lessons.length) return;

    this.reordering = true;

    // Swap positions locally
    const temp = this.lessons[index];
    this.lessons[index] = this.lessons[targetIndex];
    this.lessons[targetIndex] = temp;

    // Build reorder request
    const reorderPayload = this.lessons.map((lesson, i) => ({
      lessonId: lesson.id,
      position: i + 1
    }));

    this.http.put(`${environment.apiBaseUrl}/courses/${this.courseId}/lessons/reorder`, { lessonOrders: reorderPayload }).subscribe({
      next: () => {
        this.reordering = false;
        this.loadLessons();
      },
      error: () => {
        this.reordering = false;
        // Revert on failure
        this.loadLessons();
      }
    });
  }

  deleteLesson(lesson: VideoLesson): void {
    if (!confirm(`Are you sure you want to delete "${lesson.title}"?`)) return;

    this.http.delete(`${environment.apiBaseUrl}/courses/${this.courseId}/lessons/${lesson.id}`).subscribe({
      next: () => this.loadLessons(),
      error: () => alert('Failed to delete lesson.')
    });
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private resetForm(): void {
    this.newLesson = { title: '', description: '' };
    this.selectedFile = null;
    this.showCreateForm = false;
  }
}
