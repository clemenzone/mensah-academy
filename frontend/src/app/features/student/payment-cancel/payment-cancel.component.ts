import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-payment-cancel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="payment-result">
      <div class="result-card cancel">
        <div class="icon">&#10007;</div>
        <h1>Payment Cancelled</h1>
        <p>Your payment was not completed. No charges have been made to your account. You can try again whenever you're ready.</p>
        <div class="actions">
          <a routerLink="/courses" class="btn-primary">Back to Courses</a>
          <a routerLink="/student/dashboard" class="btn-secondary">Go to Dashboard</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-result {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      padding: 2rem;
    }

    .result-card {
      text-align: center;
      max-width: 480px;
      padding: 3rem 2rem;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      background: white;
    }

    .icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      font-size: 2rem;
      font-weight: bold;
    }

    .cancel .icon {
      background-color: #fff3e0;
      color: #e65100;
    }

    h1 {
      font-size: 1.5rem;
      color: #333;
      margin: 0 0 0.75rem;
    }

    p {
      color: #666;
      line-height: 1.6;
      margin: 0 0 2rem;
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .btn-primary, .btn-secondary {
      display: block;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.95rem;
      text-align: center;
    }

    .btn-primary {
      background-color: #3f51b5;
      color: white;
    }

    .btn-primary:hover {
      background-color: #303f9f;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: #333;
      border: 1px solid #e0e0e0;
    }

    .btn-secondary:hover {
      background-color: #eeeeee;
    }
  `]
})
export class PaymentCancelComponent {}
