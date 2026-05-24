import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, CreateTeacherRequest } from '../../../core/services/admin.service';
import { User } from '../../../core/models/user.model';
import { Role } from '../../../core/models/role.enum';
import { Page } from '../../../core/models/course.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, LoadingSpinnerComponent],
  template: `
    <div class="user-management">
      <header class="page-header">
        <h2>User Management</h2>
        <button class="btn btn-primary" (click)="showInviteForm = !showInviteForm">
          {{ showInviteForm ? 'Cancel' : 'Invite Teacher' }}
        </button>
      </header>

      <!-- Invite Teacher Form -->
      <div class="invite-form-container" *ngIf="showInviteForm">
        <form (ngSubmit)="inviteTeacher()" class="invite-form">
          <h3>Invite New Teacher</h3>
          <div class="form-row">
            <div class="form-group">
              <label for="teacherEmail">Email</label>
              <input
                id="teacherEmail"
                type="email"
                [(ngModel)]="inviteRequest.email"
                name="teacherEmail"
                placeholder="teacher@example.com"
                required />
            </div>
            <div class="form-group">
              <label for="teacherName">Full Name</label>
              <input
                id="teacherName"
                type="text"
                [(ngModel)]="inviteRequest.fullName"
                name="teacherName"
                placeholder="Full Name"
                required />
            </div>
            <button type="submit" class="btn btn-primary" [disabled]="inviteLoading">
              {{ inviteLoading ? 'Sending...' : 'Send Invitation' }}
            </button>
          </div>
          <p class="success-message" *ngIf="inviteSuccess">{{ inviteSuccess }}</p>
          <p class="error-message" *ngIf="inviteError">{{ inviteError }}</p>
        </form>
      </div>

      <!-- Search Bar -->
      <div class="search-bar">
        <input
          type="text"
          [(ngModel)]="searchQuery"
          (keyup.enter)="searchUsers()"
          placeholder="Search by name or email..."
          aria-label="Search users" />
        <button class="btn btn-secondary" (click)="searchUsers()">Search</button>
      </div>

      <!-- Loading State -->
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <!-- Error State -->
      <div class="error-message" *ngIf="error">{{ error }}</div>

      <!-- Users Table -->
      <div class="table-container" *ngIf="!loading && usersPage">
        <table class="data-table" aria-label="Users table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of usersPage.content">
              <td>{{ user.fullName }}</td>
              <td>{{ user.email }}</td>
              <td>
                <select
                  [ngModel]="user.role"
                  (ngModelChange)="onRoleChange(user, $event)"
                  [attr.aria-label]="'Change role for ' + user.fullName"
                  class="role-select">
                  <option *ngFor="let role of roles" [value]="role">{{ formatRole(role) }}</option>
                </select>
              </td>
              <td>
                <span class="status-badge" [class.suspended]="user.suspended" [class.active]="!user.suspended">
                  {{ user.suspended ? 'Suspended' : 'Active' }}
                </span>
              </td>
              <td class="actions-cell">
                <button
                  *ngIf="!user.suspended"
                  class="btn btn-danger btn-sm"
                  (click)="suspendUser(user)"
                  [attr.aria-label]="'Suspend ' + user.fullName">
                  Suspend
                </button>
                <button
                  *ngIf="user.suspended"
                  class="btn btn-success btn-sm"
                  (click)="reactivateUser(user)"
                  [attr.aria-label]="'Reactivate ' + user.fullName">
                  Reactivate
                </button>
              </td>
            </tr>
            <tr *ngIf="usersPage.content.length === 0">
              <td colspan="5" class="empty-state">No users found.</td>
            </tr>
          </tbody>
        </table>

        <app-pagination
          [currentPage]="usersPage.number"
          [totalPages]="usersPage.totalPages"
          (pageChange)="onPageChange($event)">
        </app-pagination>
      </div>
    </div>
  `,
  styles: [`
    .user-management {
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

    .invite-form-container {
      background: #f8f9fa;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .invite-form h3 {
      margin: 0 0 1rem;
      font-size: 1.125rem;
      color: #1a1a2e;
    }

    .form-row {
      display: flex;
      gap: 1rem;
      align-items: flex-end;
      flex-wrap: wrap;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
      min-width: 200px;
    }

    .form-group label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #333;
    }

    .form-group input {
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .search-bar {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }

    .search-bar input {
      flex: 1;
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.875rem;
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

    .role-select {
      padding: 0.25rem 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.8125rem;
      background: white;
    }

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-badge.active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.suspended {
      background: #ffebee;
      color: #c62828;
    }

    .actions-cell {
      white-space: nowrap;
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

    .btn-success {
      background: #66bb6a;
      color: white;
    }

    .btn-success:hover {
      background: #43a047;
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
export class UserManagementComponent implements OnInit {
  usersPage: Page<User> | null = null;
  searchQuery = '';
  loading = false;
  error = '';
  roles = Object.values(Role);

  showInviteForm = false;
  inviteRequest: CreateTeacherRequest = { email: '', fullName: '' };
  inviteLoading = false;
  inviteSuccess = '';
  inviteError = '';

  private currentPage = 0;
  private pageSize = 10;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  searchUsers(): void {
    this.currentPage = 0;
    this.loadUsers();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadUsers();
  }

  onRoleChange(user: User, newRole: string): void {
    this.adminService.changeUserRole(user.id, newRole).subscribe({
      next: (updatedUser) => {
        const index = this.usersPage!.content.findIndex(u => u.id === user.id);
        if (index !== -1) {
          this.usersPage!.content[index] = updatedUser;
        }
      },
      error: (err) => {
        this.error = 'Failed to change user role. Please try again.';
        // Revert the select by reloading
        this.loadUsers();
      }
    });
  }

  suspendUser(user: User): void {
    if (!confirm(`Are you sure you want to suspend ${user.fullName}?`)) {
      return;
    }
    this.adminService.suspendUser(user.id).subscribe({
      next: () => {
        user.suspended = true;
      },
      error: () => {
        this.error = 'Failed to suspend user. Please try again.';
      }
    });
  }

  reactivateUser(user: User): void {
    this.adminService.reactivateUser(user.id).subscribe({
      next: () => {
        user.suspended = false;
      },
      error: () => {
        this.error = 'Failed to reactivate user. Please try again.';
      }
    });
  }

  inviteTeacher(): void {
    this.inviteLoading = true;
    this.inviteSuccess = '';
    this.inviteError = '';

    this.adminService.inviteTeacher(this.inviteRequest).subscribe({
      next: (user) => {
        this.inviteSuccess = `Invitation sent to ${user.email} successfully.`;
        this.inviteRequest = { email: '', fullName: '' };
        this.inviteLoading = false;
        this.loadUsers();
      },
      error: (err) => {
        this.inviteError = err.error?.message || 'Failed to send invitation. Please try again.';
        this.inviteLoading = false;
      }
    });
  }

  formatRole(role: string): string {
    return role.replace('_', '/').replace(/\b\w/g, c => c.toUpperCase()).replace(/\B\w+/g, w => w.toLowerCase());
  }

  private loadUsers(): void {
    this.loading = true;
    this.error = '';

    this.adminService.searchUsers(this.searchQuery, this.currentPage, this.pageSize).subscribe({
      next: (page) => {
        this.usersPage = page;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load users. Please try again.';
        this.loading = false;
      }
    });
  }
}
