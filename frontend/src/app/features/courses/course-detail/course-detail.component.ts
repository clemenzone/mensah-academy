import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CourseService } from '@core/services/course.service';
import { EnrollmentService } from '@core/services/enrollment.service';
import { AuthService } from '@core/services/auth.service';
import { Course, VideoLesson } from '@core/models/course.model';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="course-detail">
      <div class="loading" *ngIf="loading">
        <p>Loading course details...</p>
      </div>

      <div class="error" *ngIf="error">
        <p>{{ error }}</p>
        <a routerLink="/courses" class="btn-back">Back to Catalog</a>
      </div>

      <div *ngIf="course && !loading && !error">
        <div class="breadcrumb">
          <a routerLink="/courses">Course Catalog</a>
          <span> / </span>
          <span>{{ course.title }}</span>
        </div>

        <!-- Hero Banner -->
        <div class="course-hero">
          <span class="course-category">{{ course.category }}</span>
          <h1 class="course-title">{{ course.title }}</h1>
          <p class="course-teacher">Taught by <strong>{{ course.teacherName }}</strong></p>
        </div>

        <div class="course-layout">
          <!-- Main Content -->
          <div class="course-main">
            <!-- Description -->
            <section class="section">
              <h2>About This Course</h2>
              <p class="description-text">{{ course.description }}</p>
            </section>

            <!-- What You'll Get -->
            <section class="section">
              <h2>What You'll Get</h2>
              <div class="benefits-grid">
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">play_circle</span>
                  <div>
                    <strong>{{ lessons.length }} Video Lesson{{ lessons.length !== 1 ? 's' : '' }}</strong>
                    <p>On-demand video content you can watch anytime</p>
                  </div>
                </div>
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">assignment</span>
                  <div>
                    <strong>Assignments & Quizzes</strong>
                    <p>Hands-on practice with instructor feedback</p>
                  </div>
                </div>
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">trending_up</span>
                  <div>
                    <strong>Progress Tracking</strong>
                    <p>Monitor your learning journey step by step</p>
                  </div>
                </div>
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">all_inclusive</span>
                  <div>
                    <strong>Lifetime Access</strong>
                    <p>Learn at your own pace, forever</p>
                  </div>
                </div>
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">workspace_premium</span>
                  <div>
                    <strong>Certificate of Completion</strong>
                    <p>Earn a certificate when you finish</p>
                  </div>
                </div>
                <div class="benefit-item">
                  <span class="material-icons benefit-icon">support_agent</span>
                  <div>
                    <strong>Instructor Support</strong>
                    <p>Get help when you need it</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Course Content -->
            <section class="section" *ngIf="lessons.length > 0">
              <h2>Course Content</h2>
              <ul class="lesson-list">
                <li *ngFor="let lesson of lessons; let i = index" class="lesson-item">
                  <div class="lesson-number">{{ i + 1 }}</div>
                  <div class="lesson-info">
                    <span class="lesson-title">{{ lesson.title }}</span>
                    <span class="lesson-description" *ngIf="lesson.description">{{ lesson.description }}</span>
                  </div>
                  <span class="lesson-duration" *ngIf="lesson.durationSeconds">
                    {{ formatDuration(lesson.durationSeconds) }}
                  </span>
                </li>
              </ul>
            </section>
          </div>

          <!-- Sidebar -->
          <div class="course-sidebar">
            <!-- Enrollment Card -->
            <div class="enrollment-card">
              <p class="price">{{ course.price | currency }}</p>

              <button
                class="btn-enroll"
                (click)="onEnroll()"
                [disabled]="enrolling">
                <span class="material-icons">shopping_cart</span>
                {{ enrolling ? 'Processing...' : 'Enroll Online' }}
              </button>
              <p class="enroll-error" *ngIf="enrollError">{{ enrollError }}</p>

              <div class="divider">
                <span>or</span>
              </div>

              <!-- Face-to-Face Option -->
              <div class="face-to-face">
                <h4>Prefer Face-to-Face Tutoring?</h4>
                <p>We offer in-person tutoring sessions for this course. Get personalized attention from our instructors.</p>
                <a href="mailto:tutoring@mensahacademy.com?subject=Face-to-Face Tutoring: {{ course.title }}" class="btn-tutoring">
                  <span class="material-icons">person</span>
                  Request In-Person Tutoring
                </a>
                <p class="tutoring-note">We'll get back to you within 24 hours to schedule a session.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .course-detail {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .loading, .error {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .error { color: #d32f2f; }

    .btn-back {
      display: inline-block;
      margin-top: 1rem;
      padding: 0.5rem 1rem;
      background-color: #3f51b5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
    }

    .breadcrumb {
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
      color: #666;
    }

    .breadcrumb a {
      color: #3f51b5;
      text-decoration: none;
    }

    .breadcrumb a:hover { text-decoration: underline; }

    /* Hero */
    .course-hero {
      background: linear-gradient(135deg, #3f51b5, #1a237e);
      color: white;
      padding: 2.5rem;
      border-radius: 12px;
      margin-bottom: 2rem;
    }

    .course-category {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: rgba(255,255,255,0.2);
      border-radius: 16px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 0.75rem;
    }

    .course-title {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 0.5rem;
    }

    .course-teacher {
      font-size: 1rem;
      opacity: 0.9;
      margin: 0;
    }

    /* Layout */
    .course-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 2rem;
      align-items: start;
    }

    @media (max-width: 900px) {
      .course-layout {
        grid-template-columns: 1fr;
      }
    }

    /* Sections */
    .section {
      margin-bottom: 2.5rem;
    }

    .section h2 {
      font-size: 1.375rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #e8eaf6;
    }

    .description-text {
      font-size: 1rem;
      line-height: 1.7;
      color: #444;
    }

    /* Benefits */
    .benefits-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
    }

    @media (max-width: 600px) {
      .benefits-grid { grid-template-columns: 1fr; }
    }

    .benefit-item {
      display: flex;
      gap: 0.75rem;
      align-items: flex-start;
    }

    .benefit-icon {
      font-size: 1.5rem;
      color: #3f51b5;
      margin-top: 2px;
    }

    .benefit-item strong {
      display: block;
      font-size: 0.9rem;
      color: #1a1a2e;
      margin-bottom: 0.125rem;
    }

    .benefit-item p {
      margin: 0;
      font-size: 0.8125rem;
      color: #666;
      line-height: 1.4;
    }

    /* Lessons */
    .lesson-list {
      list-style: none;
      padding: 0;
      margin: 0;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
    }

    .lesson-item {
      display: flex;
      align-items: center;
      padding: 0.875rem 1.25rem;
      border-bottom: 1px solid #f0f0f0;
      gap: 1rem;
    }

    .lesson-item:last-child { border-bottom: none; }

    .lesson-number {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #e8eaf6;
      color: #3f51b5;
      border-radius: 50%;
      font-size: 0.8rem;
      font-weight: 600;
      flex-shrink: 0;
    }

    .lesson-info { flex: 1; }

    .lesson-title {
      font-weight: 500;
      color: #333;
      font-size: 0.9rem;
    }

    .lesson-description {
      display: block;
      font-size: 0.8rem;
      color: #666;
      margin-top: 0.125rem;
    }

    .lesson-duration {
      font-size: 0.8rem;
      color: #888;
      flex-shrink: 0;
    }

    /* Sidebar */
    .course-sidebar {
      position: sticky;
      top: 120px;
    }

    .enrollment-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.75rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    }

    .price {
      font-size: 2.25rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 1rem;
      text-align: center;
    }

    .btn-enroll {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      padding: 0.875rem;
      background-color: #3f51b5;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .btn-enroll:hover:not(:disabled) { background-color: #303f9f; }
    .btn-enroll:disabled { background-color: #9fa8da; cursor: not-allowed; }

    .enroll-error {
      color: #d32f2f;
      font-size: 0.8125rem;
      margin-top: 0.5rem;
      text-align: center;
    }

    /* Divider */
    .divider {
      display: flex;
      align-items: center;
      margin: 1.5rem 0;
    }

    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #e0e0e0;
    }

    .divider span {
      padding: 0 0.75rem;
      font-size: 0.8125rem;
      color: #999;
      text-transform: uppercase;
    }

    /* Face-to-Face */
    .face-to-face {
      text-align: center;
    }

    .face-to-face h4 {
      font-size: 0.9375rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .face-to-face > p {
      font-size: 0.8125rem;
      color: #666;
      line-height: 1.5;
      margin: 0 0 1rem;
    }

    .btn-tutoring {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      padding: 0.75rem;
      background-color: white;
      color: #3f51b5;
      border: 2px solid #3f51b5;
      border-radius: 6px;
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-tutoring:hover {
      background-color: #e8eaf6;
    }

    .tutoring-note {
      font-size: 0.75rem;
      color: #999;
      margin: 0.75rem 0 0;
    }
  `]
})
export class CourseDetailComponent implements OnInit {
  course: Course | null = null;
  lessons: VideoLesson[] = [];
  loading = false;
  lessonsLoading = false;
  error: string | null = null;
  enrolling = false;
  enrollError: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadCourse(id);
    }
  }

  loadCourse(id: number): void {
    this.loading = true;
    this.error = null;

    this.courseService.getCourse(id).subscribe({
      next: (course: Course) => {
        this.course = course;
        this.loading = false;
        this.loadLessons(id);
      },
      error: () => {
        this.error = 'Failed to load course details.';
        this.loading = false;
      }
    });
  }

  loadLessons(courseId: number): void {
    this.lessonsLoading = true;

    this.courseService.getCourseLessons(courseId).subscribe({
      next: (lessons: VideoLesson[]) => {
        this.lessons = lessons.sort((a, b) => a.orderPosition - b.orderPosition);
        this.lessonsLoading = false;
      },
      error: () => {
        this.lessons = [];
        this.lessonsLoading = false;
      }
    });
  }

  onEnroll(): void {
    if (!this.authService.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (!this.course) return;

    this.enrolling = true;
    this.enrollError = null;

    this.enrollmentService.checkout(this.course.id).subscribe({
      next: (response) => {
        window.location.href = response.sessionUrl;
      },
      error: (err) => {
        this.enrolling = false;
        this.enrollError = err?.error?.message || 'Failed to start checkout. Please try again.';
      }
    });
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}
