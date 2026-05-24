import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="register-container">
      <h2>Create Account</h2>

      <div class="error-message" *ngIf="errorMessage" role="alert">
        {{ errorMessage }}
      </div>

      <div class="success-message" *ngIf="successMessage" role="status">
        {{ successMessage }}
      </div>

      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" *ngIf="!successMessage">
        <div class="form-field">
          <label>I am a</label>
          <div class="role-selector">
            <label class="role-option" [class.selected]="registerForm.get('role')?.value === 'STUDENT_PARENT'">
              <input type="radio" formControlName="role" value="STUDENT_PARENT" />
              <span class="role-label">Learner (Parent/Student)</span>
            </label>
            <label class="role-option" [class.selected]="registerForm.get('role')?.value === 'TEACHER'">
              <input type="radio" formControlName="role" value="TEACHER" />
              <span class="role-label">Teacher</span>
            </label>
          </div>
        </div>

        <div class="form-field">
          <label for="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            formControlName="fullName"
            placeholder="Enter your full name"
            autocomplete="name"
          />
          <span class="field-error" *ngIf="registerForm.get('fullName')?.touched && registerForm.get('fullName')?.errors?.['required']">
            Full name is required
          </span>
        </div>

        <div class="form-field">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="Enter your email"
            autocomplete="email"
          />
          <span class="field-error" *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['required']">
            Email is required
          </span>
          <span class="field-error" *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['email']">
            Please enter a valid email
          </span>
        </div>

        <div class="form-field">
          <label for="password">Password</label>
          <input
            id="password"
            type="password"
            formControlName="password"
            placeholder="Enter your password"
            autocomplete="new-password"
          />
          <div class="password-requirements" *ngIf="registerForm.get('password')?.dirty">
            <span [class.met]="hasMinLength" [class.unmet]="!hasMinLength">
              &#x2022; At least 8 characters
            </span>
            <span [class.met]="hasUppercase" [class.unmet]="!hasUppercase">
              &#x2022; At least one uppercase letter
            </span>
            <span [class.met]="hasLowercase" [class.unmet]="!hasLowercase">
              &#x2022; At least one lowercase letter
            </span>
            <span [class.met]="hasDigit" [class.unmet]="!hasDigit">
              &#x2022; At least one digit
            </span>
          </div>
        </div>

        <div class="form-field">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            formControlName="confirmPassword"
            placeholder="Confirm your password"
            autocomplete="new-password"
          />
          <span class="field-error" *ngIf="registerForm.get('confirmPassword')?.touched && registerForm.errors?.['passwordMismatch']">
            Passwords do not match
          </span>
        </div>

        <button type="submit" [disabled]="registerForm.invalid || isLoading" class="submit-btn">
          {{ isLoading ? 'Creating account...' : 'Register' }}
        </button>
      </form>

      <p class="login-link">
        Already have an account? <a routerLink="/auth/login">Login</a>
      </p>
    </div>
  `,
  styles: [`
    .register-container {
      max-width: 400px;
      margin: 2rem auto;
      padding: 2rem;
    }

    h2 {
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .form-field {
      margin-bottom: 1rem;
    }

    .form-field label {
      display: block;
      margin-bottom: 0.25rem;
      font-weight: 500;
    }

    .role-selector {
      display: flex;
      gap: 1rem;
      margin-top: 0.5rem;
    }

    .role-option {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: normal !important;
    }

    .role-option:hover {
      border-color: #3f51b5;
    }

    .role-option.selected {
      border-color: #3f51b5;
      background-color: #e8eaf6;
    }

    .role-option input[type="radio"] {
      width: auto;
      margin: 0;
    }

    .role-label {
      font-size: 0.9rem;
    }

    .form-field input {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
    }

    .form-field input:focus {
      outline: none;
      border-color: #1976d2;
      box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
    }

    .field-error {
      color: #d32f2f;
      font-size: 0.75rem;
      margin-top: 0.25rem;
      display: block;
    }

    .error-message {
      background-color: #fdecea;
      color: #d32f2f;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .success-message {
      background-color: #e8f5e9;
      color: #2e7d32;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .password-requirements {
      margin-top: 0.5rem;
      font-size: 0.75rem;
    }

    .password-requirements span {
      display: block;
      margin-bottom: 0.125rem;
    }

    .password-requirements .met {
      color: #2e7d32;
    }

    .password-requirements .unmet {
      color: #9e9e9e;
    }

    .submit-btn {
      width: 100%;
      padding: 0.75rem;
      background-color: #1976d2;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      margin-top: 0.5rem;
    }

    .submit-btn:hover:not(:disabled) {
      background-color: #1565c0;
    }

    .submit-btn:disabled {
      background-color: #bdbdbd;
      cursor: not-allowed;
    }

    .login-link {
      text-align: center;
      margin-top: 1rem;
      font-size: 0.875rem;
    }

    .login-link a {
      color: #1976d2;
      text-decoration: none;
    }

    .login-link a:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      role: ['STUDENT_PARENT', [Validators.required]],
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, this.passwordValidator]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  get hasMinLength(): boolean {
    const password = this.registerForm.get('password')?.value || '';
    return password.length >= 8;
  }

  get hasUppercase(): boolean {
    const password = this.registerForm.get('password')?.value || '';
    return /[A-Z]/.test(password);
  }

  get hasLowercase(): boolean {
    const password = this.registerForm.get('password')?.value || '';
    return /[a-z]/.test(password);
  }

  get hasDigit(): boolean {
    const password = this.registerForm.get('password')?.value || '';
    return /\d/.test(password);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password, fullName, role } = this.registerForm.value;

    this.authService.register(email, password, fullName, role).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Registration successful! Please check your email to verify your account.';
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }

  private passwordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const hasUppercase = /[A-Z]/.test(value);
    const hasLowercase = /[a-z]/.test(value);
    const hasDigit = /\d/.test(value);
    const hasMinLength = value.length >= 8;

    const valid = hasUppercase && hasLowercase && hasDigit && hasMinLength;
    return valid ? null : { passwordStrength: true };
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }
}
