import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { QuizService } from '../../../core/services/quiz.service';
import {
  Quiz,
  QuizDetail,
  CreateQuizRequest,
  CreateQuestionRequest,
  CreateAnswerOptionRequest,
  QuestionType
} from '../../../core/models/quiz.model';

@Component({
  selector: 'app-quiz-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="quiz-management">
      <h2>Quiz Management</h2>

      <!-- Quiz List -->
      <div *ngIf="!showForm && !showDetail" class="quiz-list">
        <div class="actions-bar">
          <button class="btn btn-primary" (click)="openCreateForm()">Create Quiz</button>
        </div>

        <div *ngIf="quizzes.length === 0" class="empty-state">
          <p>No quizzes yet. Create your first quiz to get started.</p>
        </div>

        <div *ngFor="let quiz of quizzes" class="quiz-card">
          <div class="quiz-info">
            <h3>{{ quiz.title }}</h3>
            <div class="quiz-meta">
              <span *ngIf="quiz.timeLimitMinutes">Time Limit: {{ quiz.timeLimitMinutes }} min</span>
              <span>Passing Score: {{ quiz.passingScore }}%</span>
              <span>Retakes: {{ quiz.allowRetakes ? 'Allowed' : 'Not Allowed' }}</span>
            </div>
          </div>
          <div class="quiz-actions">
            <button class="btn btn-secondary" (click)="viewQuiz(quiz)">View</button>
            <button class="btn btn-secondary" (click)="editQuiz(quiz)">Edit</button>
            <button class="btn btn-danger" (click)="deleteQuiz(quiz)">Delete</button>
          </div>
        </div>
      </div>

      <!-- Quiz Detail View -->
      <div *ngIf="showDetail && selectedQuizDetail" class="quiz-detail">
        <button class="btn btn-back" (click)="backToList()">← Back to Quizzes</button>
        <h3>{{ selectedQuizDetail.title }}</h3>
        <div class="quiz-meta">
          <span *ngIf="selectedQuizDetail.timeLimitMinutes">Time Limit: {{ selectedQuizDetail.timeLimitMinutes }} min</span>
          <span>Passing Score: {{ selectedQuizDetail.passingScore }}%</span>
          <span>Retakes: {{ selectedQuizDetail.allowRetakes ? 'Allowed' : 'Not Allowed' }}</span>
        </div>

        <div class="questions-list">
          <h4>Questions ({{ selectedQuizDetail.questions.length }})</h4>
          <div *ngFor="let question of selectedQuizDetail.questions; let i = index" class="question-card">
            <div class="question-header">
              <span class="question-number">Q{{ i + 1 }}</span>
              <span class="question-type badge">{{ question.type }}</span>
              <span class="question-points">{{ question.points }} pts</span>
            </div>
            <p class="question-text">{{ question.questionText }}</p>
            <ul *ngIf="question.answerOptions.length > 0" class="options-list">
              <li *ngFor="let option of question.answerOptions"
                  [class.correct]="option.correct">
                {{ option.optionText }}
                <span *ngIf="option.correct" class="correct-badge">✓ Correct</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Quiz Create/Edit Form -->
      <div *ngIf="showForm" class="quiz-form">
        <button class="btn btn-back" (click)="cancelForm()">← Cancel</button>
        <h3>{{ editingQuiz ? 'Edit Quiz' : 'Create Quiz' }}</h3>

        <div class="form-group">
          <label for="title">Title</label>
          <input id="title" type="text" [(ngModel)]="formData.title" placeholder="Quiz title" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="timeLimit">Time Limit (minutes)</label>
            <input id="timeLimit" type="number" [(ngModel)]="formData.timeLimitMinutes" placeholder="Optional" />
          </div>
          <div class="form-group">
            <label for="passingScore">Passing Score (%)</label>
            <input id="passingScore" type="number" [(ngModel)]="formData.passingScore" min="1" max="100" />
          </div>
        </div>

        <div class="form-group checkbox-group">
          <label>
            <input type="checkbox" [(ngModel)]="formData.allowRetakes" />
            Allow Retakes
          </label>
        </div>

        <!-- Questions -->
        <div class="questions-section">
          <div class="section-header">
            <h4>Questions</h4>
            <button class="btn btn-secondary btn-sm" (click)="addQuestion()">+ Add Question</button>
          </div>

          <div *ngFor="let question of formData.questions; let qi = index" class="question-form-card">
            <div class="question-form-header">
              <span>Question {{ qi + 1 }}</span>
              <button class="btn btn-danger btn-sm" (click)="removeQuestion(qi)">Remove</button>
            </div>

            <div class="form-group">
              <label>Question Text</label>
              <textarea [(ngModel)]="question.questionText" rows="2" placeholder="Enter question..."></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Type</label>
                <select [(ngModel)]="question.type" (ngModelChange)="onQuestionTypeChange(qi)">
                  <option [value]="QuestionType.MULTIPLE_CHOICE">Multiple Choice</option>
                  <option [value]="QuestionType.TRUE_FALSE">True/False</option>
                  <option [value]="QuestionType.SHORT_ANSWER">Short Answer</option>
                </select>
              </div>
              <div class="form-group">
                <label>Points</label>
                <input type="number" [(ngModel)]="question.points" min="1" />
              </div>
            </div>

            <!-- Answer Options for MC/TF -->
            <div *ngIf="question.type !== QuestionType.SHORT_ANSWER" class="options-section">
              <label>Answer Options</label>
              <div *ngFor="let option of question.answerOptions; let oi = index" class="option-row">
                <input type="text" [(ngModel)]="option.optionText" placeholder="Option text" />
                <label class="correct-label">
                  <input type="radio" [name]="'correct_' + qi" [checked]="option.correct"
                         (change)="setCorrectOption(qi, oi)" />
                  Correct
                </label>
                <button *ngIf="question.type === QuestionType.MULTIPLE_CHOICE"
                        class="btn btn-danger btn-xs" (click)="removeOption(qi, oi)">×</button>
              </div>
              <button *ngIf="question.type === QuestionType.MULTIPLE_CHOICE"
                      class="btn btn-secondary btn-xs" (click)="addOption(qi)">+ Add Option</button>
            </div>

            <div *ngIf="question.type === QuestionType.SHORT_ANSWER" class="short-answer-note">
              <p><em>Short answer questions will be graded manually by the teacher.</em></p>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn btn-primary" (click)="saveQuiz()" [disabled]="!isFormValid()">
            {{ editingQuiz ? 'Update Quiz' : 'Create Quiz' }}
          </button>
          <button class="btn btn-secondary" (click)="cancelForm()">Cancel</button>
        </div>
      </div>

      <!-- Error/Success Messages -->
      <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>
      <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
    </div>
  `,
  styles: [`
    .quiz-management { padding: 2rem; max-width: 900px; margin: 0 auto; }
    .actions-bar { margin-bottom: 1.5rem; }
    .quiz-card { display: flex; justify-content: space-between; align-items: center; padding: 1rem; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 1rem; }
    .quiz-info h3 { margin: 0 0 0.5rem 0; }
    .quiz-meta { display: flex; gap: 1rem; font-size: 0.875rem; color: #666; }
    .quiz-actions { display: flex; gap: 0.5rem; }
    .empty-state { text-align: center; padding: 3rem; color: #666; }
    .btn { padding: 0.5rem 1rem; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
    .btn-primary { background: #1976d2; color: white; }
    .btn-primary:disabled { background: #90caf9; cursor: not-allowed; }
    .btn-secondary { background: #e0e0e0; color: #333; }
    .btn-danger { background: #d32f2f; color: white; }
    .btn-back { background: none; color: #1976d2; padding: 0; margin-bottom: 1rem; }
    .btn-sm { padding: 0.25rem 0.75rem; font-size: 0.8rem; }
    .btn-xs { padding: 0.15rem 0.5rem; font-size: 0.75rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; margin-bottom: 0.25rem; font-weight: 500; }
    .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; font-size: 0.875rem; box-sizing: border-box; }
    .form-row { display: flex; gap: 1rem; }
    .form-row .form-group { flex: 1; }
    .checkbox-group label { display: flex; align-items: center; gap: 0.5rem; font-weight: normal; }
    .questions-section { margin-top: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .section-header h4 { margin: 0; }
    .question-form-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
    .question-form-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; font-weight: 500; }
    .options-section { margin-top: 0.5rem; }
    .option-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
    .option-row input[type="text"] { flex: 1; }
    .correct-label { display: flex; align-items: center; gap: 0.25rem; white-space: nowrap; font-size: 0.8rem; }
    .short-answer-note { color: #666; font-size: 0.875rem; }
    .form-actions { margin-top: 2rem; display: flex; gap: 1rem; }
    .quiz-detail .quiz-meta { margin-bottom: 1.5rem; }
    .questions-list h4 { margin-bottom: 1rem; }
    .question-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
    .question-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; }
    .question-number { font-weight: 600; }
    .badge { background: #e3f2fd; color: #1565c0; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.75rem; }
    .question-points { color: #666; font-size: 0.875rem; }
    .question-text { margin: 0.5rem 0; }
    .options-list { list-style: none; padding: 0; margin: 0.5rem 0 0 0; }
    .options-list li { padding: 0.35rem 0.5rem; border-radius: 4px; margin-bottom: 0.25rem; }
    .options-list li.correct { background: #e8f5e9; }
    .correct-badge { color: #2e7d32; font-size: 0.75rem; margin-left: 0.5rem; }
    .alert { padding: 0.75rem 1rem; border-radius: 4px; margin-top: 1rem; }
    .alert-error { background: #ffebee; color: #c62828; }
    .alert-success { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class QuizManagementComponent implements OnInit {
  QuestionType = QuestionType;

  courseId!: number;
  quizzes: Quiz[] = [];
  showForm = false;
  showDetail = false;
  editingQuiz: Quiz | null = null;
  selectedQuizDetail: QuizDetail | null = null;
  errorMessage = '';
  successMessage = '';

  formData: CreateQuizRequest = this.getEmptyForm();

  constructor(
    private route: ActivatedRoute,
    private quizService: QuizService
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadQuizzes();
  }

  loadQuizzes(): void {
    this.quizService.getQuizzes(this.courseId).subscribe({
      next: (quizzes) => this.quizzes = quizzes,
      error: (err) => this.errorMessage = 'Failed to load quizzes.'
    });
  }

  openCreateForm(): void {
    this.editingQuiz = null;
    this.formData = this.getEmptyForm();
    this.showForm = true;
    this.showDetail = false;
    this.clearMessages();
  }

  editQuiz(quiz: Quiz): void {
    this.editingQuiz = quiz;
    this.clearMessages();
    this.quizService.getQuiz(this.courseId, quiz.id).subscribe({
      next: (detail) => {
        this.formData = {
          title: detail.title,
          timeLimitMinutes: detail.timeLimitMinutes,
          passingScore: detail.passingScore,
          allowRetakes: detail.allowRetakes,
          questions: detail.questions.map(q => ({
            questionText: q.questionText,
            type: q.type as QuestionType,
            points: q.points,
            orderPosition: q.orderPosition,
            answerOptions: q.answerOptions.map(o => ({
              optionText: o.optionText,
              correct: o.correct || false
            }))
          }))
        };
        this.showForm = true;
        this.showDetail = false;
      },
      error: () => this.errorMessage = 'Failed to load quiz details.'
    });
  }

  viewQuiz(quiz: Quiz): void {
    this.clearMessages();
    this.quizService.getQuiz(this.courseId, quiz.id).subscribe({
      next: (detail) => {
        this.selectedQuizDetail = detail;
        this.showDetail = true;
        this.showForm = false;
      },
      error: () => this.errorMessage = 'Failed to load quiz details.'
    });
  }

  deleteQuiz(quiz: Quiz): void {
    if (!confirm(`Are you sure you want to delete "${quiz.title}"?`)) return;
    this.clearMessages();
    this.quizService.deleteQuiz(this.courseId, quiz.id).subscribe({
      next: () => {
        this.successMessage = 'Quiz deleted successfully.';
        this.loadQuizzes();
      },
      error: () => this.errorMessage = 'Failed to delete quiz.'
    });
  }

  saveQuiz(): void {
    if (!this.isFormValid()) return;
    this.clearMessages();

    // Assign order positions
    this.formData.questions.forEach((q, i) => q.orderPosition = i + 1);

    const request = this.formData;

    if (this.editingQuiz) {
      this.quizService.updateQuiz(this.courseId, this.editingQuiz.id, request).subscribe({
        next: () => {
          this.successMessage = 'Quiz updated successfully.';
          this.showForm = false;
          this.loadQuizzes();
        },
        error: () => this.errorMessage = 'Failed to update quiz.'
      });
    } else {
      this.quizService.createQuiz(this.courseId, request).subscribe({
        next: () => {
          this.successMessage = 'Quiz created successfully.';
          this.showForm = false;
          this.loadQuizzes();
        },
        error: () => this.errorMessage = 'Failed to create quiz.'
      });
    }
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingQuiz = null;
  }

  backToList(): void {
    this.showDetail = false;
    this.selectedQuizDetail = null;
  }

  addQuestion(): void {
    this.formData.questions.push({
      questionText: '',
      type: QuestionType.MULTIPLE_CHOICE,
      points: 1,
      orderPosition: this.formData.questions.length + 1,
      answerOptions: [
        { optionText: '', correct: true },
        { optionText: '', correct: false }
      ]
    });
  }

  removeQuestion(index: number): void {
    this.formData.questions.splice(index, 1);
  }

  onQuestionTypeChange(questionIndex: number): void {
    const question = this.formData.questions[questionIndex];
    if (question.type === QuestionType.TRUE_FALSE) {
      question.answerOptions = [
        { optionText: 'True', correct: true },
        { optionText: 'False', correct: false }
      ];
    } else if (question.type === QuestionType.SHORT_ANSWER) {
      question.answerOptions = [];
    } else if (question.type === QuestionType.MULTIPLE_CHOICE && question.answerOptions.length < 2) {
      question.answerOptions = [
        { optionText: '', correct: true },
        { optionText: '', correct: false }
      ];
    }
  }

  addOption(questionIndex: number): void {
    this.formData.questions[questionIndex].answerOptions.push({
      optionText: '',
      correct: false
    });
  }

  removeOption(questionIndex: number, optionIndex: number): void {
    this.formData.questions[questionIndex].answerOptions.splice(optionIndex, 1);
  }

  setCorrectOption(questionIndex: number, optionIndex: number): void {
    const options = this.formData.questions[questionIndex].answerOptions;
    options.forEach((o, i) => o.correct = i === optionIndex);
  }

  isFormValid(): boolean {
    if (!this.formData.title.trim()) return false;
    if (!this.formData.passingScore || this.formData.passingScore < 1) return false;
    if (this.formData.questions.length === 0) return false;
    return this.formData.questions.every(q => {
      if (!q.questionText.trim()) return false;
      if (!q.points || q.points < 1) return false;
      if (q.type !== QuestionType.SHORT_ANSWER) {
        if (q.answerOptions.length < 2) return false;
        if (!q.answerOptions.some(o => o.correct)) return false;
        if (q.answerOptions.some(o => !o.optionText.trim())) return false;
      }
      return true;
    });
  }

  private getEmptyForm(): CreateQuizRequest {
    return {
      title: '',
      timeLimitMinutes: null,
      passingScore: 70,
      allowRetakes: false,
      questions: []
    };
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
