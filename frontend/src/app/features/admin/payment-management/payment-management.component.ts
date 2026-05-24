import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminTransaction } from '../../../core/services/admin.service';
import { Page } from '../../../core/models/course.model';
import { TransactionStatus } from '../../../core/models/enrollment.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

interface PaymentFilters {
  userId?: number;
  courseId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}

@Component({
  selector: 'app-payment-management',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, LoadingSpinnerComponent],
  template: `
    <div class="payment-management">
      <header class="page-header">
        <h2>Payment Management</h2>
        <p class="subtitle">View and filter all platform transactions</p>
      </header>

      <!-- Filter Form -->
      <div class="filter-form">
        <div class="filter-row">
          <div class="filter-group">
            <label for="filterStatus">Status</label>
            <select id="filterStatus" [(ngModel)]="filters.status" name="filterStatus">
              <option value="">All Statuses</option>
              <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
            </select>
          </div>
          <div class="filter-group">
            <label for="filterStartDate">Start Date</label>
            <input
              id="filterStartDate"
              type="date"
              [(ngModel)]="filters.startDate"
              name="filterStartDate" />
          </div>
          <div class="filter-group">
            <label for="filterEndDate">End Date</label>
            <input
              id="filterEndDate"
              type="date"
              [(ngModel)]="filters.endDate"
              name="filterEndDate" />
          </div>
          <div class="filter-group">
            <label for="filterUserId">User ID</label>
            <input
              id="filterUserId"
              type="number"
              [(ngModel)]="filters.userId"
              name="filterUserId"
              placeholder="User ID" />
          </div>
          <div class="filter-group">
            <label for="filterCourseId">Course ID</label>
            <input
              id="filterCourseId"
              type="number"
              [(ngModel)]="filters.courseId"
              name="filterCourseId"
              placeholder="Course ID" />
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" (click)="applyFilters()">Apply Filters</button>
          <button class="btn btn-secondary" (click)="clearFilters()">Clear</button>
        </div>
      </div>

      <!-- Loading State -->
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <!-- Error State -->
      <div class="error-message" *ngIf="error">{{ error }}</div>

      <!-- Transactions Table -->
      <div class="table-container" *ngIf="!loading && transactionsPage">
        <table class="data-table" aria-label="Transactions table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">User</th>
              <th scope="col">Course</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
              <th scope="col">Type</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let tx of transactionsPage.content">
              <td>{{ tx.createdAt | date:'medium' }}</td>
              <td>{{ tx.userName || 'N/A' }}</td>
              <td>{{ tx.courseName || 'N/A' }}</td>
              <td>{{ tx.amount | currency:tx.currency:'symbol':'1.2-2' }}</td>
              <td>
                <span class="status-badge" [ngClass]="getStatusClass(tx.status)">
                  {{ tx.status }}
                </span>
              </td>
              <td>{{ formatType(tx.type) }}</td>
            </tr>
            <tr *ngIf="transactionsPage.content.length === 0">
              <td colspan="6" class="empty-state">No transactions found.</td>
            </tr>
          </tbody>
        </table>

        <app-pagination
          [currentPage]="transactionsPage.number"
          [totalPages]="transactionsPage.totalPages"
          (pageChange)="onPageChange($event)">
        </app-pagination>
      </div>
    </div>
  `,
  styles: [`
    .payment-management {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 1.5rem;
    }

    .page-header h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.25rem;
    }

    .subtitle {
      color: #666;
      font-size: 0.875rem;
      margin: 0;
    }

    .filter-form {
      background: #f8f9fa;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.25rem;
      margin-bottom: 1.5rem;
    }

    .filter-row {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
      min-width: 150px;
    }

    .filter-group label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: #555;
    }

    .filter-group input,
    .filter-group select {
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.875rem;
      background: white;
    }

    .filter-actions {
      display: flex;
      gap: 0.5rem;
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

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-succeeded {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-failed {
      background: #ffebee;
      color: #c62828;
    }

    .status-pending {
      background: #fff3e0;
      color: #e65100;
    }

    .empty-state {
      text-align: center;
      color: #999;
      padding: 2rem !important;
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

    .btn-primary {
      background: #3f51b5;
      color: white;
    }

    .btn-primary:hover {
      background: #303f9f;
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background: #d0d0d0;
    }

    .error-message {
      color: #c62828;
      font-size: 0.875rem;
      margin-bottom: 1rem;
    }
  `]
})
export class PaymentManagementComponent implements OnInit {
  transactionsPage: Page<AdminTransaction> | null = null;
  loading = false;
  error = '';
  filters: PaymentFilters = {};
  statuses = Object.values(TransactionStatus);

  private currentPage = 0;
  private pageSize = 10;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  applyFilters(): void {
    this.currentPage = 0;
    this.loadTransactions();
  }

  clearFilters(): void {
    this.filters = {};
    this.currentPage = 0;
    this.loadTransactions();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadTransactions();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SUCCEEDED': return 'status-succeeded';
      case 'FAILED': return 'status-failed';
      case 'PENDING': return 'status-pending';
      default: return '';
    }
  }

  formatType(type: string): string {
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/\B\w+/g, w => w.toLowerCase());
  }

  private loadTransactions(): void {
    this.loading = true;
    this.error = '';

    this.adminService.getTransactions(this.filters, this.currentPage, this.pageSize).subscribe({
      next: (page) => {
        this.transactionsPage = page;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load transactions. Please try again.';
        this.loading = false;
      }
    });
  }
}
