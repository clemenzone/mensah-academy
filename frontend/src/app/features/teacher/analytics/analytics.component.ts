import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TeacherDashboardService } from '../../../core/services/teacher-dashboard.service';
import { CourseAnalytics, QuizAnalyticsItem } from '../../../core/models/teacher-dashboard.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="analytics">
      <div class="header">
        <div>
          <a routerLink="/teacher/courses" class="back-link">&larr; Back to Courses</a>
          <h1>Course Analytics</h1>
        </div>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading">
        <p>Loading analytics...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-message">
        <p>{{ error }}</p>
        <button (click)="loadAnalytics()" class="btn btn-retry">Retry</button>
      </div>

      <!-- Analytics content -->
      <div *ngIf="!loading && !error && analytics" class="analytics-content">
        <h2>{{ analytics.courseTitle }}</h2>

        <!-- Overview cards -->
        <div class="overview-cards">
          <div class="overview-card">
            <span class="card-value">{{ analytics.averageQuizScore | number:'1.1-1' }}%</span>
            <span class="card-label">Average Quiz Score</span>
          </div>
          <div class="overview-card">
            <span class="card-value">{{ analytics.assignmentCompletionRate | number:'1.1-1' }}%</span>
            <span class="card-label">Assignment Completion Rate</span>
          </div>
          <div class="overview-card">
            <span class="card-value">{{ analytics.totalQuizAttempts }}</span>
            <span class="card-label">Total Quiz Attempts</span>
          </div>
          <div class="overview-card">
            <span class="card-value">{{ analytics.gradedSubmissions }}/{{ analytics.totalAssignmentSubmissions }}</span>
            <span class="card-label">Graded / Total Submissions</span>
          </div>
        </div>

        <!-- Quiz scores chart (bar chart using CSS) -->
        <div class="chart-section">
          <h3>Quiz Scores</h3>
          <div *ngIf="analytics.quizAnalytics.length === 0" class="empty-chart">
            <p>No quiz data available yet.</p>
          </div>
          <div *ngIf="analytics.quizAnalytics.length > 0" class="bar-chart">
            <div *ngFor="let quiz of analytics.quizAnalytics" class="bar-row">
              <div class="bar-label" [title]="quiz.quizTitle">{{ quiz.quizTitle }}</div>
              <div class="bar-container">
                <div
                  class="bar-fill"
                  [style.width.%]="quiz.averageScore ?? 0"
                  [ngClass]="getScoreClass(quiz.averageScore)">
                </div>
                <span class="bar-value">
                  {{ quiz.averageScore !== null ? (quiz.averageScore | number:'1.1-1') + '%' : 'N/A' }}
                </span>
              </div>
              <div class="bar-attempts">{{ quiz.attemptCount }} attempt{{ quiz.attemptCount !== 1 ? 's' : '' }}</div>
            </div>
          </div>
        </div>

        <!-- Completion rate visual -->
        <div class="chart-section">
          <h3>Completion Overview</h3>
          <div class="completion-chart">
            <div class="completion-item">
              <div class="completion-label">Assignment Completion</div>
              <div class="progress-bar-container">
                <div
                  class="progress-bar-fill"
                  [style.width.%]="analytics.assignmentCompletionRate"
                  [ngClass]="getScoreClass(analytics.assignmentCompletionRate)">
                </div>
              </div>
              <span class="completion-value">{{ analytics.assignmentCompletionRate | number:'1.1-1' }}%</span>
            </div>
            <div class="completion-item">
              <div class="completion-label">Average Quiz Performance</div>
              <div class="progress-bar-container">
                <div
                  class="progress-bar-fill"
                  [style.width.%]="analytics.averageQuizScore"
                  [ngClass]="getScoreClass(analytics.averageQuizScore)">
                </div>
              </div>
              <span class="completion-value">{{ analytics.averageQuizScore | number:'1.1-1' }}%</span>
            </div>
          </div>
        </div>

        <!-- Quiz details table -->
        <div *ngIf="analytics.quizAnalytics.length > 0" class="chart-section">
          <h3>Quiz Details</h3>
          <table class="details-table">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Average Score</th>
                <th>Attempts</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let quiz of analytics.quizAnalytics">
                <td>{{ quiz.quizTitle }}</td>
                <td>{{ quiz.averageScore !== null ? (quiz.averageScore | number:'1.1-1') + '%' : 'No attempts' }}</td>
                <td>{{ quiz.attemptCount }}</td>
                <td>
                  <span class="performance-badge" [ngClass]="getScoreClass(quiz.averageScore)">
                    {{ getPerformanceLabel(quiz.averageScore) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics {
      padding: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    .header {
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

    h2 {
      color: #1a1a2e;
      margin-bottom: 1.5rem;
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

    .overview-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2.5rem;
    }

    .overview-card {
      background: #fff;
      border-radius: 8px;
      padding: 1.5rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .card-value {
      display: block;
      font-size: 1.75rem;
      font-weight: 700;
      color: #1a1a2e;
    }

    .card-label {
      display: block;
      font-size: 0.8rem;
      color: #666;
      margin-top: 0.25rem;
    }

    .chart-section {
      background: #fff;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .chart-section h3 {
      margin: 0 0 1.25rem 0;
      color: #1a1a2e;
      font-size: 1.1rem;
    }

    .empty-chart {
      text-align: center;
      padding: 2rem;
      color: #888;
    }

    .bar-chart {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .bar-row {
      display: grid;
      grid-template-columns: 150px 1fr 100px;
      align-items: center;
      gap: 1rem;
    }

    .bar-label {
      font-size: 0.85rem;
      color: #333;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .bar-container {
      position: relative;
      height: 28px;
      background: #f0f0f0;
      border-radius: 14px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 14px;
      transition: width 0.5s ease;
      min-width: 2px;
    }

    .bar-fill.score-high {
      background: linear-gradient(90deg, #4caf50, #66bb6a);
    }

    .bar-fill.score-medium {
      background: linear-gradient(90deg, #ff9800, #ffb74d);
    }

    .bar-fill.score-low {
      background: linear-gradient(90deg, #f44336, #ef5350);
    }

    .bar-value {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.75rem;
      font-weight: 600;
      color: #333;
    }

    .bar-attempts {
      font-size: 0.75rem;
      color: #888;
      text-align: right;
    }

    .completion-chart {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .completion-item {
      display: grid;
      grid-template-columns: 180px 1fr 60px;
      align-items: center;
      gap: 1rem;
    }

    .completion-label {
      font-size: 0.85rem;
      color: #333;
    }

    .progress-bar-container {
      height: 20px;
      background: #f0f0f0;
      border-radius: 10px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      border-radius: 10px;
      transition: width 0.5s ease;
    }

    .progress-bar-fill.score-high {
      background: linear-gradient(90deg, #4caf50, #66bb6a);
    }

    .progress-bar-fill.score-medium {
      background: linear-gradient(90deg, #ff9800, #ffb74d);
    }

    .progress-bar-fill.score-low {
      background: linear-gradient(90deg, #f44336, #ef5350);
    }

    .completion-value {
      font-size: 0.85rem;
      font-weight: 600;
      color: #333;
      text-align: right;
    }

    .details-table {
      width: 100%;
      border-collapse: collapse;
    }

    .details-table th,
    .details-table td {
      padding: 0.75rem 1rem;
      text-align: left;
      border-bottom: 1px solid #eee;
    }

    .details-table th {
      font-weight: 600;
      font-size: 0.8rem;
      color: #555;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .details-table td {
      font-size: 0.875rem;
    }

    .performance-badge {
      padding: 0.2rem 0.6rem;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .performance-badge.score-high {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .performance-badge.score-medium {
      background: #fff3e0;
      color: #e65100;
    }

    .performance-badge.score-low {
      background: #fce4ec;
      color: #c62828;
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
    }

    .btn-retry {
      margin-top: 1rem;
      background: #dc3545;
      color: #fff;
      border-color: #dc3545;
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  courseId!: number;
  analytics: CourseAnalytics | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private teacherDashboardService: TeacherDashboardService
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.loading = true;
    this.error = null;

    this.teacherDashboardService.getCourseAnalytics(this.courseId).subscribe({
      next: (data) => {
        this.analytics = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load analytics. Please try again.';
        this.loading = false;
      }
    });
  }

  getScoreClass(score: number | null): string {
    if (score === null) return 'score-low';
    if (score >= 70) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
  }

  getPerformanceLabel(score: number | null): string {
    if (score === null) return 'No data';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Average';
    return 'Needs Improvement';
  }
}
