import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuizService } from '../../../core/services/quiz.service';
import { AssignmentService } from '../../../core/services/assignment.service';
import { CourseService } from '../../../core/services/course.service';
import {
  Quiz,
  QuizAttemptSummary,
  QuizDetail,
  GradeShortAnswerRequest
} from '../../../core/models/quiz.model';
import {
  Assignment,
  AssignmentSubmission,
  GradeRequest
} from '../../../core/models/assignment.model';
import { Course } from '../../../core/models/course.model';

interface PendingAnswer {
  answerId: number;
  questionText: string;
  shortAnswerText: string;
  studentName: string;
  quizTitle: string;
  points: number;
  grading: {
    pointsAwarded: number;
    correct: boolean;
  };
}

@Component({
  selector: 'app-grading',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grading">
      <h2>Grading</h2>

      <!-- Grading Mode Tabs -->
      <div class="grading-tabs">
        <button class="tab-btn" [class.active]="gradingMode === 'assignments'" (click)="switchMode('assignments')">
          Assignment Submissions
        </button>
        <button class="tab-btn" [class.active]="gradingMode === 'quizzes'" (click)="switchMode('quizzes')">
          Quiz Short Answers
        </button>
      </div>

      <!-- ASSIGNMENT GRADING -->
      <div *ngIf="gradingMode === 'assignments'">
        <p class="subtitle">Review and grade student assignment submissions.</p>

        <!-- Course Selection -->
        <div class="course-selector">
          <label for="assignmentCourseSelect">Select Course:</label>
          <select id="assignmentCourseSelect" [(ngModel)]="selectedCourseId" (ngModelChange)="onCourseChangeAssignments()">
            <option [ngValue]="null">-- Select a course --</option>
            <option *ngFor="let course of courses" [ngValue]="course.id">{{ course.title }}</option>
          </select>
        </div>

        <!-- Assignment Selection -->
        <div *ngIf="selectedCourseId" class="assignment-selector">
          <label for="assignmentSelect">Select Assignment:</label>
          <select id="assignmentSelect" [(ngModel)]="selectedAssignmentId" (ngModelChange)="onAssignmentChange()">
            <option [ngValue]="null">-- Select an assignment --</option>
            <option *ngFor="let assignment of assignments" [ngValue]="assignment.id">
              {{ assignment.title }} (Due: {{ assignment.dueDate | date:'shortDate' }})
            </option>
          </select>
        </div>

        <!-- Submissions List -->
        <div *ngIf="submissions.length > 0" class="submissions-list">
          <h3>Submissions ({{ submissions.length }})</h3>

          <div *ngFor="let submission of submissions; let i = index" class="submission-card">
            <div class="submission-header">
              <span class="student-name">{{ submission.studentName }}</span>
              <span class="submitted-at">Submitted: {{ submission.submittedAt | date:'medium' }}</span>
              <span class="status-badge" [class.graded]="submission.status === 'GRADED'" [class.pending]="submission.status === 'PENDING_REVIEW'">
                {{ submission.status === 'GRADED' ? 'Graded' : 'Pending' }}
              </span>
            </div>

            <div class="response-section">
              <label class="field-label">Student's Response:</label>
              <div class="student-response">{{ submission.responseText }}</div>
            </div>

            <div *ngIf="submission.fileUrl" class="file-section">
              <label class="field-label">Attached File:</label>
              <a [href]="submission.fileUrl" target="_blank" rel="noopener" class="file-link">📎 View File</a>
            </div>

            <!-- Grading Form -->
            <div *ngIf="submission.status === 'PENDING_REVIEW'" class="grading-form">
              <div class="grading-controls">
                <div class="form-group">
                  <label>Score:</label>
                  <input type="number" [(ngModel)]="submissionGrades[submission.id].score"
                         [min]="0" [max]="getMaxScoreForAssignment()" />
                  <span class="max-hint">/ {{ getMaxScoreForAssignment() }}</span>
                </div>
                <div class="form-group feedback-group">
                  <label>Feedback:</label>
                  <textarea [(ngModel)]="submissionGrades[submission.id].feedback"
                            rows="2" placeholder="Provide feedback to the student..."></textarea>
                </div>
              </div>
              <button class="btn btn-primary" (click)="gradeSubmission(submission, i)"
                      [disabled]="gradingSubmissionIndex === i">
                {{ gradingSubmissionIndex === i ? 'Saving...' : 'Submit Grade' }}
              </button>
            </div>

            <!-- Already Graded -->
            <div *ngIf="submission.status === 'GRADED'" class="graded-info">
              <p><strong>Score:</strong> {{ submission.score }} / {{ getMaxScoreForAssignment() }}</p>
              <p *ngIf="submission.feedback"><strong>Feedback:</strong> {{ submission.feedback }}</p>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="selectedAssignmentId && submissions.length === 0 && !loading" class="empty-state">
          <p>No submissions for this assignment yet.</p>
        </div>
      </div>

      <!-- QUIZ GRADING -->
      <div *ngIf="gradingMode === 'quizzes'">
        <p class="subtitle">Review and grade short-answer quiz responses.</p>

        <!-- Course Selection -->
        <div class="course-selector">
          <label for="quizCourseSelect">Select Course:</label>
          <select id="quizCourseSelect" [(ngModel)]="selectedCourseId" (ngModelChange)="onCourseChangeQuizzes()">
            <option [ngValue]="null">-- Select a course --</option>
            <option *ngFor="let course of courses" [ngValue]="course.id">{{ course.title }}</option>
          </select>
        </div>

        <!-- Quiz Selection -->
        <div *ngIf="selectedCourseId" class="quiz-selector">
          <label for="quizSelect">Select Quiz:</label>
          <select id="quizSelect" [(ngModel)]="selectedQuizId" (ngModelChange)="onQuizChange()">
            <option [ngValue]="null">-- Select a quiz --</option>
            <option *ngFor="let quiz of quizzes" [ngValue]="quiz.id">{{ quiz.title }}</option>
          </select>
        </div>

        <!-- Pending Short Answers -->
        <div *ngIf="pendingAnswers.length > 0" class="pending-answers">
          <h3>Pending Short Answers ({{ pendingAnswers.length }})</h3>

          <div *ngFor="let answer of pendingAnswers; let i = index" class="answer-card">
            <div class="answer-header">
              <span class="student-name">{{ answer.studentName }}</span>
              <span class="quiz-title">{{ answer.quizTitle }}</span>
              <span class="max-points">Max: {{ answer.points }} pts</span>
            </div>

            <div class="question-section">
              <label class="field-label">Question:</label>
              <p class="question-text">{{ answer.questionText }}</p>
            </div>

            <div class="answer-section">
              <label class="field-label">Student's Answer:</label>
              <div class="student-answer">{{ answer.shortAnswerText }}</div>
            </div>

            <div class="grading-section">
              <div class="grading-controls">
                <div class="form-group">
                  <label>Points Awarded:</label>
                  <input type="number" [(ngModel)]="answer.grading.pointsAwarded"
                         [min]="0" [max]="answer.points" />
                  <span class="max-hint">/ {{ answer.points }}</span>
                </div>
                <div class="form-group correct-toggle">
                  <label>
                    <input type="checkbox" [(ngModel)]="answer.grading.correct" />
                    Mark as Correct
                  </label>
                </div>
              </div>
              <button class="btn btn-primary" (click)="gradeAnswer(answer, i)"
                      [disabled]="gradingInProgress === i">
                {{ gradingInProgress === i ? 'Saving...' : 'Submit Grade' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="selectedQuizId && pendingAnswers.length === 0 && !loading" class="empty-state">
          <p>No pending short answers to grade for this quiz.</p>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="loading">
        <p>Loading...</p>
      </div>

      <!-- Messages -->
      <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>
      <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
    </div>
  `,
  styles: [`
    .grading { padding: 2rem; max-width: 900px; margin: 0 auto; }
    .subtitle { color: #666; margin-bottom: 1.5rem; }

    /* Tabs */
    .grading-tabs { display: flex; border-bottom: 2px solid #e0e0e0; margin-bottom: 1.5rem; }
    .tab-btn { padding: 0.75rem 1.5rem; border: none; background: none; cursor: pointer; font-size: 1rem; color: #666; border-bottom: 2px solid transparent; margin-bottom: -2px; }
    .tab-btn.active { color: #1976d2; border-bottom-color: #1976d2; font-weight: 500; }
    .tab-btn:hover { color: #1976d2; }

    /* Selectors */
    .course-selector, .quiz-selector, .assignment-selector { margin-bottom: 1.5rem; }
    .course-selector label, .quiz-selector label, .assignment-selector label { display: block; margin-bottom: 0.25rem; font-weight: 500; }
    .course-selector select, .quiz-selector select, .assignment-selector select { width: 100%; max-width: 400px; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; font-size: 0.9rem; }

    /* Submissions List */
    .submissions-list h3 { margin-bottom: 1rem; }
    .submission-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .submission-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f0f0f0; flex-wrap: wrap; }
    .student-name { font-weight: 600; }
    .submitted-at { color: #666; font-size: 0.85rem; }
    .status-badge { margin-left: auto; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; font-weight: 500; }
    .status-badge.graded { background: #e8f5e9; color: #2e7d32; }
    .status-badge.pending { background: #fff3e0; color: #e65100; }

    .response-section { margin-bottom: 1rem; }
    .student-response { background: #f5f5f5; padding: 0.75rem 1rem; border-radius: 4px; border-left: 3px solid #1976d2; white-space: pre-wrap; }
    .file-section { margin-bottom: 1rem; }
    .file-link { color: #1976d2; text-decoration: none; }
    .file-link:hover { text-decoration: underline; }

    .grading-form { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #f0f0f0; }
    .grading-form .grading-controls { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
    .grading-form .form-group { display: flex; align-items: center; gap: 0.5rem; }
    .grading-form .form-group label { font-size: 0.875rem; white-space: nowrap; min-width: 70px; }
    .grading-form input[type="number"] { width: 70px; padding: 0.35rem; border: 1px solid #ccc; border-radius: 4px; text-align: center; }
    .feedback-group { flex-direction: column; align-items: flex-start !important; }
    .feedback-group textarea { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; font-size: 0.875rem; resize: vertical; box-sizing: border-box; }

    .graded-info { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #f0f0f0; }
    .graded-info p { margin: 0.25rem 0; font-size: 0.9rem; }

    /* Quiz grading styles */
    .pending-answers h3 { margin-bottom: 1rem; }
    .answer-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .answer-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f0f0f0; }
    .quiz-title { color: #666; font-size: 0.875rem; }
    .max-points { margin-left: auto; background: #e3f2fd; color: #1565c0; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; }

    .field-label { display: block; font-weight: 500; font-size: 0.8rem; color: #666; text-transform: uppercase; margin-bottom: 0.25rem; }
    .question-section { margin-bottom: 1rem; }
    .question-text { margin: 0; color: #333; }
    .answer-section { margin-bottom: 1rem; }
    .student-answer { background: #f5f5f5; padding: 0.75rem 1rem; border-radius: 4px; border-left: 3px solid #1976d2; white-space: pre-wrap; }

    .grading-section { display: flex; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }
    .grading-controls { display: flex; align-items: center; gap: 1.5rem; flex: 1; }
    .grading-controls .form-group { display: flex; align-items: center; gap: 0.5rem; }
    .grading-controls .form-group label { font-size: 0.875rem; white-space: nowrap; }
    .grading-controls input[type="number"] { width: 60px; padding: 0.35rem; border: 1px solid #ccc; border-radius: 4px; text-align: center; }
    .max-hint { color: #666; font-size: 0.8rem; }
    .correct-toggle label { display: flex; align-items: center; gap: 0.35rem; font-size: 0.875rem; cursor: pointer; }

    .btn { padding: 0.5rem 1rem; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
    .btn-primary { background: #1976d2; color: white; }
    .btn-primary:hover { background: #1565c0; }
    .btn-primary:disabled { background: #90caf9; cursor: not-allowed; }

    .empty-state { text-align: center; padding: 3rem; color: #666; }
    .loading { text-align: center; padding: 2rem; color: #666; }
    .alert { padding: 0.75rem 1rem; border-radius: 4px; margin-top: 1rem; }
    .alert-error { background: #ffebee; color: #c62828; }
    .alert-success { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class GradingComponent implements OnInit {
  // Mode
  gradingMode: 'assignments' | 'quizzes' = 'assignments';

  // Shared
  courses: Course[] = [];
  selectedCourseId: number | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Assignment grading
  assignments: Assignment[] = [];
  selectedAssignmentId: number | null = null;
  submissions: AssignmentSubmission[] = [];
  submissionGrades: Record<number, { score: number; feedback: string }> = {};
  gradingSubmissionIndex: number | null = null;

  // Quiz grading
  quizzes: Quiz[] = [];
  selectedQuizId: number | null = null;
  pendingAnswers: PendingAnswer[] = [];
  gradingInProgress: number | null = null;

  constructor(
    private quizService: QuizService,
    private assignmentService: AssignmentService,
    private courseService: CourseService
  ) {}

  ngOnInit(): void {
    this.loadTeacherCourses();
  }

  switchMode(mode: 'assignments' | 'quizzes'): void {
    this.gradingMode = mode;
    this.selectedCourseId = null;
    this.selectedAssignmentId = null;
    this.selectedQuizId = null;
    this.assignments = [];
    this.submissions = [];
    this.quizzes = [];
    this.pendingAnswers = [];
    this.clearMessages();
  }

  loadTeacherCourses(): void {
    this.courseService.getTeacherCourses().subscribe({
      next: (courses) => this.courses = courses,
      error: () => this.errorMessage = 'Failed to load courses.'
    });
  }

  // --- Assignment Grading ---

  onCourseChangeAssignments(): void {
    this.assignments = [];
    this.submissions = [];
    this.selectedAssignmentId = null;
    this.clearMessages();

    if (this.selectedCourseId) {
      this.assignmentService.getAssignments(this.selectedCourseId).subscribe({
        next: (assignments) => this.assignments = assignments,
        error: () => this.errorMessage = 'Failed to load assignments.'
      });
    }
  }

  onAssignmentChange(): void {
    this.submissions = [];
    this.submissionGrades = {};
    this.clearMessages();

    if (this.selectedCourseId && this.selectedAssignmentId) {
      this.loadSubmissions();
    }
  }

  loadSubmissions(): void {
    if (!this.selectedCourseId || !this.selectedAssignmentId) return;

    this.loading = true;
    this.assignmentService.getSubmissions(this.selectedCourseId, this.selectedAssignmentId).subscribe({
      next: (submissions) => {
        this.submissions = submissions;
        // Initialize grading forms for pending submissions
        submissions.forEach(s => {
          if (s.status === 'PENDING_REVIEW') {
            this.submissionGrades[s.id] = { score: 0, feedback: '' };
          }
        });
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load submissions.';
        this.loading = false;
      }
    });
  }

  gradeSubmission(submission: AssignmentSubmission, index: number): void {
    this.clearMessages();
    this.gradingSubmissionIndex = index;

    const grade = this.submissionGrades[submission.id];
    if (grade.score < 0 || grade.score > this.getMaxScoreForAssignment()) {
      this.errorMessage = `Score must be between 0 and ${this.getMaxScoreForAssignment()}.`;
      this.gradingSubmissionIndex = null;
      return;
    }

    const request: GradeRequest = {
      score: grade.score,
      feedback: grade.feedback
    };

    this.assignmentService.gradeSubmission(submission.id, request).subscribe({
      next: (graded) => {
        this.successMessage = 'Submission graded successfully.';
        // Update the submission in the list
        const idx = this.submissions.findIndex(s => s.id === submission.id);
        if (idx !== -1) {
          this.submissions[idx] = graded;
        }
        this.gradingSubmissionIndex = null;
      },
      error: () => {
        this.errorMessage = 'Failed to grade submission.';
        this.gradingSubmissionIndex = null;
      }
    });
  }

  getMaxScoreForAssignment(): number {
    const assignment = this.assignments.find(a => a.id === this.selectedAssignmentId);
    return assignment?.maxScore || 100;
  }

  // --- Quiz Grading ---

  onCourseChangeQuizzes(): void {
    this.quizzes = [];
    this.pendingAnswers = [];
    this.selectedQuizId = null;
    this.clearMessages();

    if (this.selectedCourseId) {
      this.quizService.getQuizzes(this.selectedCourseId).subscribe({
        next: (quizzes) => this.quizzes = quizzes,
        error: () => this.errorMessage = 'Failed to load quizzes.'
      });
    }
  }

  onQuizChange(): void {
    this.pendingAnswers = [];
    this.clearMessages();

    if (this.selectedCourseId && this.selectedQuizId) {
      this.loadPendingAnswers();
    }
  }

  loadPendingAnswers(): void {
    if (!this.selectedCourseId || !this.selectedQuizId) return;

    this.loading = true;
    this.quizService.getAttempts(this.selectedCourseId, this.selectedQuizId).subscribe({
      next: (attempts) => {
        const pendingAttempts = attempts.filter(a => a.status === 'PENDING_REVIEW');

        this.pendingAnswers = [];

        if (pendingAttempts.length > 0 && this.selectedCourseId && this.selectedQuizId) {
          this.quizService.getQuiz(this.selectedCourseId, this.selectedQuizId).subscribe({
            next: (quizDetail) => {
              const quiz = this.quizzes.find(q => q.id === this.selectedQuizId);
              const shortAnswerQuestions = quizDetail.questions.filter(q => q.type === 'SHORT_ANSWER');

              pendingAttempts.forEach(attempt => {
                shortAnswerQuestions.forEach(question => {
                  this.pendingAnswers.push({
                    answerId: attempt.id * 1000 + question.id,
                    questionText: question.questionText,
                    shortAnswerText: '(Answer submitted - load from attempt details)',
                    studentName: attempt.studentName,
                    quizTitle: quiz?.title || 'Quiz',
                    points: question.points,
                    grading: {
                      pointsAwarded: 0,
                      correct: false
                    }
                  });
                });
              });
              this.loading = false;
            },
            error: () => {
              this.loading = false;
              this.errorMessage = 'Failed to load quiz details.';
            }
          });
        } else {
          this.loading = false;
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Failed to load attempts.';
      }
    });
  }

  gradeAnswer(answer: PendingAnswer, index: number): void {
    this.clearMessages();
    this.gradingInProgress = index;

    const request: GradeShortAnswerRequest = {
      pointsAwarded: answer.grading.pointsAwarded,
      correct: answer.grading.correct
    };

    this.quizService.gradeShortAnswer(answer.answerId, request).subscribe({
      next: () => {
        this.successMessage = 'Answer graded successfully.';
        this.pendingAnswers.splice(index, 1);
        this.gradingInProgress = null;
      },
      error: () => {
        this.errorMessage = 'Failed to grade answer.';
        this.gradingInProgress = null;
      }
    });
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
