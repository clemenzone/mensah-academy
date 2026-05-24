import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SoccerService } from '../../../core/services/soccer.service';
import { SoccerProgram, SoccerEnrollmentRequest } from '../../../core/models/soccer.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-enrollment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="enrollment-form">
      <app-loading-spinner *ngIf="loadingProgram"></app-loading-spinner>

      <div class="error-message" *ngIf="loadError">{{ loadError }}</div>

      <div class="form-container" *ngIf="!loadingProgram && program">
        <a [routerLink]="['/soccer', program.id]" class="back-link">&larr; Back to {{ program.programName }}</a>

        <div class="form-card">
          <header class="form-header">
            <h2>Enroll in {{ program.programName }}</h2>
            <p class="program-info">
              Ages {{ program.minAge }}–{{ program.maxAge }} &middot; {{ program.price | currency }}
            </p>
          </header>

          <form [formGroup]="enrollmentForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="childName">Child's Full Name <span class="required">*</span></label>
              <input
                id="childName"
                type="text"
                formControlName="childName"
                placeholder="Enter child's full name"
                [attr.aria-invalid]="isFieldInvalid('childName')" />
              <span class="field-error" *ngIf="isFieldInvalid('childName')">
                Child's name is required.
              </span>
            </div>

            <div class="form-group">
              <label for="childDateOfBirth">Date of Birth <span class="required">*</span></label>
              <input
                id="childDateOfBirth"
                type="date"
                formControlName="childDateOfBirth"
                [attr.aria-invalid]="isFieldInvalid('childDateOfBirth')"
                (change)="validateAge()" />
              <span class="field-error" *ngIf="isFieldInvalid('childDateOfBirth') && enrollmentForm.get('childDateOfBirth')?.errors?.['required']">
                Date of birth is required.
              </span>
              <span class="age-feedback valid" *ngIf="ageValidationResult === 'valid'">
                &#10003; Child's age ({{ calculatedAge }} years) meets the program requirement ({{ program.minAge }}–{{ program.maxAge }} years).
              </span>
              <span class="age-feedback invalid" *ngIf="ageValidationResult === 'invalid'">
                &#10007; Child's age ({{ calculatedAge }} years) does not meet the program requirement ({{ program.minAge }}–{{ program.maxAge }} years).
              </span>
            </div>

            <div class="form-group">
              <label for="emergencyContact">Emergency Contact <span class="required">*</span></label>
              <input
                id="emergencyContact"
                type="text"
                formControlName="emergencyContact"
                placeholder="Name and phone number"
                [attr.aria-invalid]="isFieldInvalid('emergencyContact')" />
              <span class="field-error" *ngIf="isFieldInvalid('emergencyContact')">
                Emergency contact is required.
              </span>
            </div>

            <div class="error-message" *ngIf="submitError">{{ submitError }}</div>

            <div class="form-actions">
              <button
                type="submit"
                class="btn btn-primary btn-lg"
                [disabled]="submitting || enrollmentForm.invalid || ageValidationResult !== 'valid'">
                {{ submitting ? 'Processing...' : 'Proceed to Payment' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .enrollment-form {
      max-width: 600px;
      margin: 2rem auto;
      padding: 2rem;
    }

    .back-link {
      display: inline-block;
      color: #3f51b5;
      text-decoration: none;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .form-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border: 1px solid #e8e8e8;
    }

    .form-header {
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #f0f0f0;
    }

    .form-header h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .program-info {
      color: #666;
      font-size: 0.9rem;
      margin: 0;
    }

    .form-group {
      margin-bottom: 1.25rem;
    }

    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 500;
      color: #333;
      margin-bottom: 0.375rem;
    }

    .required {
      color: #c62828;
    }

    .form-group input {
      width: 100%;
      padding: 0.625rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 0.9rem;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }

    .form-group input:focus {
      outline: none;
      border-color: #3f51b5;
      box-shadow: 0 0 0 2px rgba(63, 81, 181, 0.1);
    }

    .form-group input[aria-invalid="true"] {
      border-color: #c62828;
    }

    .field-error {
      display: block;
      color: #c62828;
      font-size: 0.8125rem;
      margin-top: 0.25rem;
    }

    .age-feedback {
      display: block;
      font-size: 0.8125rem;
      margin-top: 0.375rem;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
    }

    .age-feedback.valid {
      color: #2e7d32;
      background: #e8f5e9;
    }

    .age-feedback.invalid {
      color: #c62828;
      background: #ffebee;
    }

    .form-actions {
      margin-top: 1.5rem;
      text-align: center;
    }

    .btn {
      padding: 0.625rem 1.25rem;
      border: none;
      border-radius: 6px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;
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

    .btn-lg {
      padding: 0.875rem 2rem;
      font-size: 1rem;
    }

    .error-message {
      color: #c62828;
      text-align: center;
      padding: 0.75rem;
      background: #ffebee;
      border-radius: 6px;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }
  `]
})
export class EnrollmentFormComponent implements OnInit {
  program: SoccerProgram | null = null;
  enrollmentForm!: FormGroup;
  loadingProgram = false;
  loadError = '';
  submitting = false;
  submitError = '';
  ageValidationResult: 'valid' | 'invalid' | null = null;
  calculatedAge: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private soccerService: SoccerService
  ) {}

  ngOnInit(): void {
    this.enrollmentForm = this.fb.group({
      childName: ['', [Validators.required]],
      childDateOfBirth: ['', [Validators.required]],
      emergencyContact: ['', [Validators.required]]
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadProgram(id);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.enrollmentForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  validateAge(): void {
    const dobValue = this.enrollmentForm.get('childDateOfBirth')?.value;
    if (!dobValue || !this.program) {
      this.ageValidationResult = null;
      this.calculatedAge = null;
      return;
    }

    const dob = new Date(dobValue);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    this.calculatedAge = age;
    this.ageValidationResult =
      age >= this.program.minAge && age <= this.program.maxAge ? 'valid' : 'invalid';
  }

  onSubmit(): void {
    if (this.enrollmentForm.invalid || this.ageValidationResult !== 'valid' || !this.program) {
      this.enrollmentForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = '';

    const request: SoccerEnrollmentRequest = {
      programId: this.program.id,
      children: [{
        childName: this.enrollmentForm.value.childName,
        childDateOfBirth: this.enrollmentForm.value.childDateOfBirth,
        emergencyContact: this.enrollmentForm.value.emergencyContact
      }]
    };

    this.soccerService.enroll(request).subscribe({
      next: (response) => {
        // Redirect to Stripe checkout
        window.location.href = response.sessionUrl;
      },
      error: (err) => {
        this.submitError = err.error?.message || 'Enrollment failed. Please try again.';
        this.submitting = false;
      }
    });
  }

  private loadProgram(id: number): void {
    this.loadingProgram = true;
    this.loadError = '';

    this.soccerService.getProgram(id).subscribe({
      next: (program) => {
        this.program = program;
        this.loadingProgram = false;
      },
      error: () => {
        this.loadError = 'Failed to load program details.';
        this.loadingProgram = false;
      }
    });
  }
}
