import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnrollmentService } from '@core/services/enrollment.service';
import { Transaction, TransactionStatus } from '@core/models/enrollment.model';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="payment-history">
      <h2>Payment History</h2>

      <div class="loading" *ngIf="loading">
        <p>Loading transactions...</p>
      </div>

      <div class="error" *ngIf="error">
        <p>{{ error }}</p>
      </div>

      <div *ngIf="!loading && !error && transactions.length === 0" class="empty-state">
        <p>No transactions found.</p>
      </div>

      <div class="table-container" *ngIf="!loading && !error && transactions.length > 0">
        <table class="transactions-table" aria-label="Payment history">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Course</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let transaction of transactions">
              <td>{{ transaction.createdAt | date:'mediumDate' }}</td>
              <td>{{ transaction.courseName || '—' }}</td>
              <td>{{ transaction.amount | currency:transaction.currency:'symbol':'1.2-2' }}</td>
              <td>
                <span class="status-badge" [ngClass]="getStatusClass(transaction.status)">
                  {{ transaction.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="pagination" *ngIf="totalPages > 1">
          <button
            class="btn-page"
            [disabled]="currentPage === 0"
            (click)="loadPage(currentPage - 1)">
            Previous
          </button>
          <span class="page-info">Page {{ currentPage + 1 }} of {{ totalPages }}</span>
          <button
            class="btn-page"
            [disabled]="currentPage >= totalPages - 1"
            (click)="loadPage(currentPage + 1)">
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-history {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }

    h2 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 1.5rem;
    }

    .loading, .error, .empty-state {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .error {
      color: #d32f2f;
    }

    .table-container {
      overflow-x: auto;
    }

    .transactions-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
    }

    .transactions-table th,
    .transactions-table td {
      padding: 0.75rem 1rem;
      text-align: left;
      border-bottom: 1px solid #f0f0f0;
    }

    .transactions-table th {
      background-color: #fafafa;
      font-weight: 600;
      font-size: 0.875rem;
      color: #555;
      text-transform: uppercase;
      letter-spacing: 0.025em;
    }

    .transactions-table td {
      font-size: 0.9rem;
      color: #333;
    }

    .transactions-table tbody tr:hover {
      background-color: #f9f9f9;
    }

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-succeeded {
      background-color: #e8f5e9;
      color: #2e7d32;
    }

    .status-failed {
      background-color: #ffebee;
      color: #c62828;
    }

    .status-pending {
      background-color: #fff3e0;
      color: #e65100;
    }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .btn-page {
      padding: 0.5rem 1rem;
      border: 1px solid #e0e0e0;
      background: white;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      color: #333;
    }

    .btn-page:hover:not(:disabled) {
      background-color: #f5f5f5;
    }

    .btn-page:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-info {
      font-size: 0.875rem;
      color: #666;
    }
  `]
})
export class PaymentHistoryComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = false;
  error: string | null = null;
  currentPage = 0;
  totalPages = 0;
  pageSize = 10;

  constructor(private enrollmentService: EnrollmentService) {}

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void {
    this.loading = true;
    this.error = null;
    this.currentPage = page;

    this.enrollmentService.getPaymentHistory(page, this.pageSize).subscribe({
      next: (result) => {
        this.transactions = result.content;
        this.totalPages = result.totalPages;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load payment history.';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: TransactionStatus): string {
    switch (status) {
      case TransactionStatus.SUCCEEDED:
        return 'status-succeeded';
      case TransactionStatus.FAILED:
        return 'status-failed';
      case TransactionStatus.PENDING:
        return 'status-pending';
      default:
        return '';
    }
  }
}
