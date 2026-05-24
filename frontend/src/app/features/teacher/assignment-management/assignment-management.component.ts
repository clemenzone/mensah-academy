import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AssignmentService } from '../../../core/services/assignment.service';
import { Assignment, CreateAssignmentRequest } from '../../../core/models/assignment.model';

@Component({
  selector: 'app-assignment-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="assignment-management">
      <div class="header">
        <h2>Assignment Management</h2>
        <button class="btn btn-primary" (click)="showCreateForm()">
          + New Assignment
        </button>
      </div>

      <!-- Create/Edit Form -->
      <div class="assignment-form" *ngIf="showForm">
        <h3>{{ editingAssignment ? 'Edit Assignment' : 'Create Assignment' }}</h3>
        <form (ngSubmit)="saveAssignment()">
          <div class="form-group">
            <label for="title">Title</label>
            <input
              id="title"
              type="text"
              [(ngModel)]="formData.title"
              name="title"
              required
              placeholder="Assignment title"
            />
          </div>

          <div class="form-group">
            <label for="instructions">Instructions</label>
            <textarea
              id="instructions"
              [(ngModel)]="formData.instructions"
              name="instructions"
              rows="4"
              placeholder="Provide detailed instructions for students"
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="dueDate">Due Date</label>
              <input
                id="dueDate"
                type="datetime-local"
                [(ngModel)]="formData.dueDate"
                name="dueDate"
                required
              />
            </div>

            <div class="form-group">
              <label for="maxScore">Max Score</label>
              <input
                id="maxScore"
                type="number"
                [(ngModel)]="formData.maxScore"
                name="maxScore"
                required
                min="1"
              />
            </div>
          </div>

          <div class="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                [(ngModel)]="formData.fileUploadRequired"
                name="fileUploadRequired"
              />
              File upload required
            </label>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editingAssignment ? 'Update' : 'Create') }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="cancelForm()">
              Cancel
            </button>
          </div>
        </form>
      </div>

      <!-- Error Message -->
      <div class="error-message" *ngIf="errorMessage">
        {{ errorMessage }}
      </div>

      <!-- Assignments List -->
      <div class="assignments-list" *ngIf="!showForm">
        <div class="empty-state" *ngIf="assignments.length === 0 && !loading">
          <p>No assignments yet. Create your first assignment to get started.</p>
        </div>

        <div class="loading" *ngIf="loading">Loading assignments...</div>

        <div class="assignment-card" *ngFor="let assignment of assignments">
          <div class="assignment-info">
            <h4>{{ assignment.title }}</h4>
            <p class="instructions-preview">{{ (assignment.instructions || '') | slice:0:100 }}{{ (assignment.instructions || '').length > 100 ? '...' : '' }}</p>
            <div class="assignment-meta">
              <span class="meta-item">
                <strong>Due:</strong> {{ assignment.dueDate | date:'medium' }}
              </span>
              <span class="meta-item">
                <strong>Max Score:</strong> {{ assignment.maxScore }}
              </span>
              <span class="meta-item" *ngIf="assignment.fileUploadRequired">
                📎 File upload required
              </span>
              <span class="meta-item deadline-status" [class.past-due]="isPastDue(assignment)">
                {{ isPastDue(assignment) ? 'Past due' : 'Active' }}
              </span>
            </div>
          </div>
          <div class="assignment-actions">
            <button class="btn btn-sm btn-secondary" (click)="editAssignment(assignment)">Edit</button>
            <button class="btn btn-sm btn-danger" (click)="deleteAssignment(assignment)">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .assignment-management {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .header h2 {
      margin: 0;
    }

    .assignment-form {
      background: #f9f9f9;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .assignment-form h3 {
      margin-top: 0;
      margin-bottom: 1rem;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.25rem;
      font-weight: 500;
    }

    .form-group input[type="text"],
    .form-group input[type="number"],
    .form-group input[type="datetime-local"],
    .form-group textarea {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
    }

    .form-row {
      display: flex;
      gap: 1rem;
    }

    .form-row .form-group {
      flex: 1;
    }

    .checkbox-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }

    .form-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1rem;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .btn-primary {
      background: #1976d2;
      color: white;
    }

    .btn-primary:hover {
      background: #1565c0;
    }

    .btn-primary:disabled {
      background: #90caf9;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background: #bdbdbd;
    }

    .btn-danger {
      background: #d32f2f;
      color: white;
    }

    .btn-danger:hover {
      background: #b71c1c;
    }

    .btn-sm {
      padding: 0.3rem 0.6rem;
      font-size: 0.8rem;
    }

    .error-message {
      background: #ffebee;
      color: #c62828;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .loading {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .assignment-card {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 0.75rem;
      background: white;
    }

    .assignment-info h4 {
      margin: 0 0 0.25rem 0;
    }

    .instructions-preview {
      color: #666;
      font-size: 0.9rem;
      margin: 0.25rem 0;
    }

    .assignment-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: 0.5rem;
      font-size: 0.85rem;
      color: #555;
    }

    .deadline-status {
      padding: 0.1rem 0.5rem;
      border-radius: 12px;
      background: #e8f5e9;
      color: #2e7d32;
    }

    .deadline-status.past-due {
      background: #ffebee;
      color: #c62828;
    }

    .assignment-actions {
      display: flex;
      gap: 0.5rem;
      flex-shrink: 0;
    }
  `]
})
export class AssignmentManagementComponent implements OnInit {
  courseId!: number;
  assignments: Assignment[] = [];
  loading = false;
  saving = false;
  showForm = false;
  editingAssignment: Assignment | null = null;
  errorMessage = '';

  formData: CreateAssignmentRequest = {
    title: '',
    instructions: '',
    dueDate: '',
    maxScore: 100,
    fileUploadRequired: false
  };

  constructor(
    private route: ActivatedRoute,
    private assignmentService: AssignmentService
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAssignments();
  }

  loadAssignments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.assignmentService.getAssignments(this.courseId).subscribe({
      next: (assignments) => {
        this.assignments = assignments;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load assignments.';
        this.loading = false;
      }
    });
  }

  showCreateForm(): void {
    this.editingAssignment = null;
    this.formData = {
      title: '',
      instructions: '',
      dueDate: '',
      maxScore: 100,
      fileUploadRequired: false
    };
    this.showForm = true;
    this.errorMessage = '';
  }

  editAssignment(assignment: Assignment): void {
    this.editingAssignment = assignment;
    this.formData = {
      title: assignment.title,
      instructions: assignment.instructions,
      dueDate: this.formatDateForInput(assignment.dueDate),
      maxScore: assignment.maxScore,
      fileUploadRequired: assignment.fileUploadRequired
    };
    this.showForm = true;
    this.errorMessage = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingAssignment = null;
    this.errorMessage = '';
  }

  saveAssignment(): void {
    if (!this.formData.title || !this.formData.dueDate || !this.formData.maxScore) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    if (this.editingAssignment) {
      this.assignmentService.updateAssignment(this.courseId, this.editingAssignment.id, this.formData).subscribe({
        next: () => {
          this.saving = false;
          this.showForm = false;
          this.editingAssignment = null;
          this.loadAssignments();
        },
        error: (err) => {
          this.errorMessage = 'Failed to update assignment.';
          this.saving = false;
        }
      });
    } else {
      this.assignmentService.createAssignment(this.courseId, this.formData).subscribe({
        next: () => {
          this.saving = false;
          this.showForm = false;
          this.loadAssignments();
        },
        error: (err) => {
          this.errorMessage = 'Failed to create assignment.';
          this.saving = false;
        }
      });
    }
  }

  deleteAssignment(assignment: Assignment): void {
    if (!confirm(`Are you sure you want to delete "${assignment.title}"?`)) {
      return;
    }

    this.assignmentService.deleteAssignment(this.courseId, assignment.id).subscribe({
      next: () => {
        this.loadAssignments();
      },
      error: (err) => {
        this.errorMessage = 'Failed to delete assignment.';
      }
    });
  }

  isPastDue(assignment: Assignment): boolean {
    return new Date(assignment.dueDate) < new Date();
  }

  private formatDateForInput(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().slice(0, 16);
  }
}
