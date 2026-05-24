import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SoccerService } from '../../../core/services/soccer.service';
import { SoccerProgram } from '../../../core/models/soccer.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-soccer-management',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  template: `
    <div class="soccer-management">
      <header class="page-header">
        <h2>Soccer Academy Management</h2>
        <button class="btn btn-primary" (click)="toggleForm()">
          {{ showForm ? 'Cancel' : 'Add Program' }}
        </button>
      </header>

      <!-- Create/Edit Form -->
      <div class="form-container" *ngIf="showForm">
        <form (ngSubmit)="saveProgram()" class="program-form">
          <h3>{{ editingProgram ? 'Edit Program' : 'Create New Program' }}</h3>

          <div class="form-grid">
            <div class="form-group">
              <label for="programName">Program Name</label>
              <input
                id="programName"
                type="text"
                [(ngModel)]="formData.programName"
                name="programName"
                placeholder="e.g., Junior Soccer Camp"
                required />
            </div>

            <div class="form-group">
              <label for="schedule">Schedule</label>
              <input
                id="schedule"
                type="text"
                [(ngModel)]="formData.schedule"
                name="schedule"
                placeholder="e.g., Mon-Fri 9am-3pm" />
            </div>

            <div class="form-group">
              <label for="minAge">Min Age</label>
              <input
                id="minAge"
                type="number"
                [(ngModel)]="formData.minAge"
                name="minAge"
                min="1"
                required />
            </div>

            <div class="form-group">
              <label for="maxAge">Max Age</label>
              <input
                id="maxAge"
                type="number"
                [(ngModel)]="formData.maxAge"
                name="maxAge"
                min="1"
                required />
            </div>

            <div class="form-group">
              <label for="price">Price</label>
              <input
                id="price"
                type="number"
                [(ngModel)]="formData.price"
                name="price"
                min="0"
                step="0.01"
                required />
            </div>

            <div class="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  [(ngModel)]="formData.residential"
                  name="residential" />
                Residential Program
              </label>
            </div>
          </div>

          <div class="form-group full-width">
            <label for="description">Description</label>
            <textarea
              id="description"
              [(ngModel)]="formData.description"
              name="description"
              rows="3"
              placeholder="Program description..."></textarea>
          </div>

          <div class="form-grid" *ngIf="formData.residential">
            <div class="form-group">
              <label for="accommodationDetails">Accommodation Details</label>
              <textarea
                id="accommodationDetails"
                [(ngModel)]="formData.accommodationDetails"
                name="accommodationDetails"
                rows="2"
                placeholder="Describe accommodation..."></textarea>
            </div>

            <div class="form-group">
              <label for="mealPlanDetails">Meal Plan Details</label>
              <textarea
                id="mealPlanDetails"
                [(ngModel)]="formData.mealPlanDetails"
                name="mealPlanDetails"
                rows="2"
                placeholder="Describe meal plan..."></textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editingProgram ? 'Update Program' : 'Create Program') }}
            </button>
          </div>

          <p class="success-message" *ngIf="formSuccess">{{ formSuccess }}</p>
          <p class="error-message" *ngIf="formError">{{ formError }}</p>
        </form>
      </div>

      <!-- Loading State -->
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <!-- Error State -->
      <div class="error-message" *ngIf="error">{{ error }}</div>

      <!-- Programs Table -->
      <div class="table-container" *ngIf="!loading && programs.length > 0">
        <table class="data-table" aria-label="Soccer programs table">
          <thead>
            <tr>
              <th scope="col">Program Name</th>
              <th scope="col">Age Group</th>
              <th scope="col">Schedule</th>
              <th scope="col">Price</th>
              <th scope="col">Type</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let program of programs">
              <td>{{ program.programName }}</td>
              <td>{{ program.minAge }}–{{ program.maxAge }} yrs</td>
              <td>{{ program.schedule }}</td>
              <td>{{ program.price | currency }}</td>
              <td>
                <span class="type-badge" [class.residential]="program.residential">
                  {{ program.residential ? 'Residential' : 'Day' }}
                </span>
              </td>
              <td class="actions-cell">
                <button
                  class="btn btn-secondary btn-sm"
                  (click)="editProgram(program)"
                  [attr.aria-label]="'Edit ' + program.programName">
                  Edit
                </button>
                <button
                  class="btn btn-danger btn-sm"
                  (click)="deleteProgram(program)"
                  [attr.aria-label]="'Delete ' + program.programName">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="empty-state" *ngIf="!loading && programs.length === 0 && !error">
        <p>No soccer programs yet. Click "Add Program" to create one.</p>
      </div>
    </div>
  `,
  styles: [`
    .soccer-management {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .page-header h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0;
    }

    .form-container {
      background: #f8f9fa;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .program-form h3 {
      margin: 0 0 1rem;
      font-size: 1.125rem;
      color: #1a1a2e;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .form-group.full-width {
      margin-bottom: 1rem;
    }

    .form-group label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #333;
    }

    .form-group input,
    .form-group textarea {
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.875rem;
      font-family: inherit;
    }

    .form-group textarea {
      resize: vertical;
    }

    .checkbox-group {
      justify-content: center;
    }

    .checkbox-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }

    .form-actions {
      margin-top: 1rem;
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

    .type-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      background: #e8f5e9;
      color: #2e7d32;
    }

    .type-badge.residential {
      background: #fff3e0;
      color: #e65100;
    }

    .actions-cell {
      white-space: nowrap;
      display: flex;
      gap: 0.5rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #888;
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

    .btn-primary {
      background: #3f51b5;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #303f9f;
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background: #d0d0d0;
    }

    .btn-danger {
      background: #ef5350;
      color: white;
    }

    .btn-danger:hover {
      background: #d32f2f;
    }

    .success-message {
      color: #2e7d32;
      font-size: 0.875rem;
      margin-top: 0.5rem;
    }

    .error-message {
      color: #c62828;
      font-size: 0.875rem;
      margin-top: 0.5rem;
    }
  `]
})
export class SoccerManagementComponent implements OnInit {
  programs: SoccerProgram[] = [];
  loading = false;
  error = '';

  showForm = false;
  editingProgram: SoccerProgram | null = null;
  saving = false;
  formSuccess = '';
  formError = '';

  formData: Partial<SoccerProgram> = this.getEmptyForm();

  constructor(private soccerService: SoccerService) {}

  ngOnInit(): void {
    this.loadPrograms();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  editProgram(program: SoccerProgram): void {
    this.editingProgram = program;
    this.formData = { ...program };
    this.showForm = true;
    this.formSuccess = '';
    this.formError = '';
  }

  saveProgram(): void {
    this.saving = true;
    this.formSuccess = '';
    this.formError = '';

    if (this.editingProgram) {
      this.soccerService.updateProgram(this.editingProgram.id, this.formData).subscribe({
        next: () => {
          this.formSuccess = 'Program updated successfully.';
          this.saving = false;
          this.loadPrograms();
          this.resetForm();
          this.showForm = false;
        },
        error: (err) => {
          this.formError = err.error?.message || 'Failed to update program.';
          this.saving = false;
        }
      });
    } else {
      this.soccerService.createProgram(this.formData).subscribe({
        next: () => {
          this.formSuccess = 'Program created successfully.';
          this.saving = false;
          this.loadPrograms();
          this.resetForm();
          this.showForm = false;
        },
        error: (err) => {
          this.formError = err.error?.message || 'Failed to create program.';
          this.saving = false;
        }
      });
    }
  }

  deleteProgram(program: SoccerProgram): void {
    if (!confirm(`Are you sure you want to delete "${program.programName}"?`)) {
      return;
    }

    this.soccerService.deleteProgram(program.id).subscribe({
      next: () => {
        this.programs = this.programs.filter(p => p.id !== program.id);
      },
      error: () => {
        this.error = 'Failed to delete program. Please try again.';
      }
    });
  }

  private loadPrograms(): void {
    this.loading = true;
    this.error = '';

    this.soccerService.getPrograms().subscribe({
      next: (programs) => {
        this.programs = programs;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load programs. Please try again.';
        this.loading = false;
      }
    });
  }

  private resetForm(): void {
    this.editingProgram = null;
    this.formData = this.getEmptyForm();
    this.formSuccess = '';
    this.formError = '';
  }

  private getEmptyForm(): Partial<SoccerProgram> {
    return {
      programName: '',
      description: '',
      schedule: '',
      minAge: undefined,
      maxAge: undefined,
      price: undefined,
      accommodationDetails: '',
      mealPlanDetails: '',
      residential: false
    };
  }
}
