import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SoccerService } from '../../../core/services/soccer.service';
import { SoccerProgram } from '../../../core/models/soccer.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-programs-list',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="programs-list">
      <header class="page-header">
        <h2>Mensah Soccer Academy</h2>
        <p class="subtitle">Discover our soccer training programs for young athletes</p>
      </header>

      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <div class="error-message" *ngIf="error">{{ error }}</div>

      <div class="programs-grid" *ngIf="!loading && programs.length > 0">
        <div class="program-card" *ngFor="let program of programs">
          <div class="card-header">
            <h3>{{ program.programName }}</h3>
            <span class="age-badge">Ages {{ program.minAge }}–{{ program.maxAge }}</span>
          </div>
          <p class="description">{{ program.description }}</p>
          <div class="card-details">
            <div class="detail-item">
              <span class="detail-label">Schedule</span>
              <span class="detail-value">{{ program.schedule }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Price</span>
              <span class="detail-value price">{{ program.price | currency }}</span>
            </div>
            <div class="detail-item" *ngIf="program.residential">
              <span class="residential-badge">Residential Program</span>
            </div>
          </div>
          <a [routerLink]="['/soccer', program.id]" class="btn btn-primary">View Details</a>
        </div>
      </div>

      <div class="empty-state" *ngIf="!loading && programs.length === 0 && !error">
        <p>No programs are currently available. Please check back later.</p>
      </div>
    </div>
  `,
  styles: [`
    .programs-list {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .page-header h2 {
      font-size: 2rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .subtitle {
      color: #666;
      font-size: 1.125rem;
      margin: 0;
    }

    .programs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.5rem;
    }

    .program-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border: 1px solid #e8e8e8;
      display: flex;
      flex-direction: column;
      transition: box-shadow 0.2s, transform 0.2s;
    }

    .program-card:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
      transform: translateY(-2px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
      gap: 0.5rem;
    }

    .card-header h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0;
    }

    .age-badge {
      background: #e3f2fd;
      color: #1565c0;
      padding: 0.25rem 0.75rem;
      border-radius: 16px;
      font-size: 0.75rem;
      font-weight: 500;
      white-space: nowrap;
    }

    .description {
      color: #555;
      font-size: 0.9rem;
      line-height: 1.5;
      margin-bottom: 1rem;
      flex: 1;
    }

    .card-details {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      padding-top: 0.75rem;
      border-top: 1px solid #f0f0f0;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .detail-label {
      font-size: 0.8125rem;
      color: #888;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .detail-value {
      font-size: 0.9rem;
      color: #333;
      font-weight: 500;
    }

    .detail-value.price {
      color: #2e7d32;
      font-weight: 600;
      font-size: 1rem;
    }

    .residential-badge {
      background: #fff3e0;
      color: #e65100;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .btn {
      display: inline-block;
      padding: 0.625rem 1.25rem;
      border: none;
      border-radius: 6px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      text-align: center;
      text-decoration: none;
      transition: background-color 0.2s;
    }

    .btn-primary {
      background: #3f51b5;
      color: white;
    }

    .btn-primary:hover {
      background: #303f9f;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #888;
    }

    .error-message {
      color: #c62828;
      text-align: center;
      padding: 1rem;
      background: #ffebee;
      border-radius: 8px;
      margin-bottom: 1rem;
    }
  `]
})
export class ProgramsListComponent implements OnInit {
  programs: SoccerProgram[] = [];
  loading = false;
  error = '';

  constructor(private soccerService: SoccerService) {}

  ngOnInit(): void {
    this.loadPrograms();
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
        this.error = 'Failed to load programs. Please try again later.';
        this.loading = false;
      }
    });
  }
}
