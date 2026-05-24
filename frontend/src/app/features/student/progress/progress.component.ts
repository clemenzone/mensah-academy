import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProgressService } from '../../../core/services/progress.service';
import { CourseProgress, GradesSummary, AssignmentGrade, QuizGrade } from '../../../core/models/progress.model';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule, RouterLink, ProgressBarComponent],
  template: `
    <div class="progress-view">
      <a routerLink="/student/dashboard" class="back-link">&larr; Back to Dashboard</a>

      <div class="loading" *ngIf="loading">Loading progress...</div>
      <div class="error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <div *ngIf="courseProgress && !loading">
        <h2>{{ courseProgress.courseTitle }}</h2>

        <div class="progress-overview">
          <div class="overview-header">
            <h3>Overall Progress</h3>
            <span class="percentage">{{ courseProgress.completionPercentage | number:'1.0-0' }}%</span>
          </div>
          <app-progress-bar
            [value]="courseProgress.completionPercentage"
            [showLabel]="false"
            [height]="16">
          </app-progress-bar>
          <p class="items-summary">
            {{ courseProgress.completedItems }} of {{ courseProgress.totalItems }} items completed
          </p>
        </div>

        <!-- Grades Section -->
        <div class="grades-section" *ngIf="gradesSummary">
          <!-- Assignment Grades -->
          <div class="grade-group" *ngIf="gradesSummary.assignmentGrades.length > 0">
            <h3>Assignment Grades</h3>
            <div class="grade-table">
              <div class="grade-row header">
                <span class="col-title">Assignment</span>
                <span class="col-score">Score</span>
                <span class="col-status">Status</span>
              </div>
              <div class="grade-row" *ngFor="let grade of gradesSummary.assignmentGrades">
                <span class="col-title">{{ grade.title }}</span>
                <span class="col-score">
                  <ng-container *ngIf="grade.score !== null">
                    {{ grade.score }} / {{ grade.maxScore }}
                  </ng-container>
                  <ng-container *ngIf="grade.score === null">—</ng-container>
                </span>
                <span class="col-status" [class]="'status-' + grade.status.toLowerCase()">
                  {{ formatStatus(grade.status) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Quiz Grades -->
          <div class="grade-group" *ngIf="gradesSummary.quizGrades.length > 0">
            <h3>Quiz Grades</h3>
            <div class="grade-table">
              <div class="grade-row header">
                <span class="col-title">Quiz</span>
                <span class="col-score">Score</span>
                <span class="col-status">Result</span>
              </div>
              <div class="grade-row" *ngFor="let grade of gradesSummary.quizGrades">
                <span class="col-title">{{ grade.title }}</span>
                <span class="col-score">
                  <ng-container *ngIf="grade.score !== null">
                    {{ grade.score }} / {{ grade.passingScore }}
                  </ng-container>
                  <ng-container *ngIf="grade.score === null">—</ng-container>
                </span>
                <span class="col-status" [class]="grade.passed ? 'status-passed' : 'status-failed'">
                  <ng-container *ngIf="grade.status === 'COMPLETED'">
                    {{ grade.passed ? 'Passed' : 'Failed' }}
                  </ng-container>
                  <ng-container *ngIf="grade.status !== 'COMPLETED'">
                    {{ formatStatus(grade.status) }}
                  </ng-container>
                </span>
              </div>
            </div>
          </div>

          <div class="no-grades" *ngIf="gradesSummary.assignmentGrades.length === 0 && gradesSummary.quizGrades.length === 0">
            <p>No grades available yet. Complete assignments and quizzes to see your grades here.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .progress-view {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 1.5rem;
      color: #3f51b5;
      text-decoration: none;
      font-size: 0.9rem;
    }
    .back-link:hover {
      text-decoration: underline;
    }
    h2 {
      margin: 0 0 1.5rem;
      color: #333;
    }
    .loading, .error {
      padding: 1rem;
      text-align: center;
    }
    .error {
      color: #d32f2f;
    }
    .progress-overview {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 2rem;
    }
    .overview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .overview-header h3 {
      margin: 0;
      color: #333;
    }
    .percentage {
      font-size: 1.5rem;
      font-weight: 700;
      color: #3f51b5;
    }
    .items-summary {
      margin: 0.75rem 0 0;
      font-size: 0.9rem;
      color: #666;
    }
    .grades-section {
      margin-top: 1.5rem;
    }
    .grade-group {
      margin-bottom: 2rem;
    }
    .grade-group h3 {
      margin: 0 0 1rem;
      color: #333;
      font-size: 1.1rem;
    }
    .grade-table {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
    }
    .grade-row {
      display: grid;
      grid-template-columns: 1fr 120px 120px;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f0f0f0;
      align-items: center;
    }
    .grade-row:last-child {
      border-bottom: none;
    }
    .grade-row.header {
      background: #f5f5f5;
      font-weight: 600;
      font-size: 0.85rem;
      color: #555;
      text-transform: uppercase;
    }
    .col-title {
      font-size: 0.9rem;
    }
    .col-score {
      text-align: center;
      font-size: 0.9rem;
    }
    .col-status {
      text-align: center;
      font-size: 0.8rem;
      font-weight: 500;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
    }
    .status-graded, .status-passed {
      color: #2e7d32;
      background: #e8f5e9;
    }
    .status-failed {
      color: #c62828;
      background: #ffebee;
    }
    .status-pending_review {
      color: #f57c00;
      background: #fff3e0;
    }
    .no-grades {
      text-align: center;
      padding: 2rem;
      background: #f5f5f5;
      border-radius: 8px;
      color: #666;
    }
    @media (max-width: 600px) {
      .grade-row {
        grid-template-columns: 1fr 80px 80px;
        font-size: 0.8rem;
      }
    }
  `]
})
export class ProgressComponent implements OnInit {
  courseId!: number;
  courseProgress: CourseProgress | null = null;
  gradesSummary: GradesSummary | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private progressService: ProgressService
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.loadProgress();
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  private loadProgress(): void {
    this.loading = true;
    this.errorMessage = '';

    this.progressService.getCourseProgress(this.courseId).subscribe({
      next: (progress) => {
        this.courseProgress = progress;
        this.loadGrades();
      },
      error: () => {
        this.errorMessage = 'Failed to load course progress.';
        this.loading = false;
      }
    });
  }

  private loadGrades(): void {
    this.progressService.getGradesSummary(this.courseId).subscribe({
      next: (grades) => {
        this.gradesSummary = grades;
        this.loading = false;
      },
      error: () => {
        // Grades may not be available yet, that's okay
        this.loading = false;
      }
    });
  }
}
