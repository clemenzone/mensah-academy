import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="verify-email-container">
      <div *ngIf="isLoading" class="loading">
        <h2>Verifying your email...</h2>
        <p>Please wait while we verify your email address.</p>
      </div>

      <div *ngIf="!isLoading && isSuccess" class="success">
        <h2>Email Verified</h2>
        <p>Your email has been successfully verified. You can now log in to your account.</p>
        <a routerLink="/auth/login" class="login-btn">Go to Login</a>
      </div>

      <div *ngIf="!isLoading && errorMessage" class="error">
        <h2>Verification Failed</h2>
        <p class="error-message" role="alert">{{ errorMessage }}</p>
        <a routerLink="/auth/login" class="login-btn">Go to Login</a>
      </div>

      <div *ngIf="!isLoading && !token" class="no-token">
        <h2>Invalid Link</h2>
        <p>No verification token was provided. Please check your email for the correct link.</p>
        <a routerLink="/auth/login" class="login-btn">Go to Login</a>
      </div>
    </div>
  `,
  styles: [`
    .verify-email-container {
      max-width: 400px;
      margin: 2rem auto;
      padding: 2rem;
      text-align: center;
    }

    h2 {
      margin-bottom: 1rem;
    }

    p {
      color: #616161;
      margin-bottom: 1.5rem;
    }

    .error-message {
      color: #d32f2f;
    }

    .login-btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background-color: #1976d2;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-size: 1rem;
    }

    .login-btn:hover {
      background-color: #1565c0;
    }

    .loading p {
      color: #757575;
    }
  `]
})
export class VerifyEmailComponent implements OnInit {
  token: string | null = null;
  isLoading = false;
  isSuccess = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');

    if (this.token) {
      this.verifyEmail(this.token);
    }
  }

  private verifyEmail(token: string): void {
    this.isLoading = true;

    this.authService.verifyEmail(token).subscribe({
      next: () => {
        this.isLoading = false;
        this.isSuccess = true;
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Email verification failed. The link may have expired.';
      }
    });
  }
}
