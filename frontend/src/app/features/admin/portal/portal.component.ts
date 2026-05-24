import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface AdminSection {
  title: string;
  description: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-admin-portal',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-portal">
      <header class="portal-header">
        <h1>Admin Portal</h1>
        <p class="subtitle">Manage users, courses, payments, and platform settings</p>
      </header>

      <div class="sections-grid">
        <a
          *ngFor="let section of sections"
          [routerLink]="section.route"
          class="section-card"
          [attr.aria-label]="'Navigate to ' + section.title">
          <div class="card-icon">{{ section.icon }}</div>
          <h3 class="card-title">{{ section.title }}</h3>
          <p class="card-description">{{ section.description }}</p>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .admin-portal {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .portal-header {
      margin-bottom: 2rem;
    }

    .portal-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .subtitle {
      color: #666;
      font-size: 1rem;
      margin: 0;
    }

    .sections-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .section-card {
      display: block;
      padding: 1.5rem;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      text-decoration: none;
      color: inherit;
      transition: box-shadow 0.2s, transform 0.2s;
    }

    .section-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .card-icon {
      font-size: 2rem;
      margin-bottom: 0.75rem;
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .card-description {
      font-size: 0.875rem;
      color: #666;
      margin: 0;
      line-height: 1.4;
    }
  `]
})
export class PortalComponent {
  sections: AdminSection[] = [
    {
      title: 'User Management',
      description: 'Search users, change roles, suspend or reactivate accounts, and invite teachers.',
      icon: '👥',
      route: '/admin/users'
    },
    {
      title: 'Course Oversight',
      description: 'View all courses, monitor content, and unpublish courses that violate policies.',
      icon: '📚',
      route: '/admin/courses'
    },
    {
      title: 'Payment Management',
      description: 'View all transactions with filtering by date, user, course, and status.',
      icon: '💳',
      route: '/admin/payments'
    },
    {
      title: 'Soccer Academy',
      description: 'Manage soccer programs, enrollment details, and residential offerings.',
      icon: '⚽',
      route: '/admin/soccer'
    }
  ];
}
