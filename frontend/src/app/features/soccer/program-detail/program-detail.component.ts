import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SoccerService } from '../../../core/services/soccer.service';
import { SoccerProgram } from '../../../core/models/soccer.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-program-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="program-detail">
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <div class="error-message" *ngIf="error">{{ error }}</div>

      <div class="detail-content" *ngIf="!loading && program">
        <a routerLink="/soccer" class="back-link">&larr; Back to Programs</a>

        <div class="detail-card">
          <header class="detail-header">
            <h2>{{ program.programName }}</h2>
            <span class="age-badge">Ages {{ program.minAge }}–{{ program.maxAge }}</span>
          </header>

          <p class="description">{{ program.description }}</p>

          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Schedule</span>
              <span class="info-value">{{ program.schedule }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Age Group</span>
              <span class="info-value">{{ program.minAge }} – {{ program.maxAge }} years</span>
            </div>
            <div class="info-item">
              <span class="info-label">Price</span>
              <span class="info-value price">{{ program.price | currency }}</span>
            </div>
            <div class="info-item" *ngIf="program.residential">
              <span class="info-label">Program Type</span>
              <span class="info-value">Residential</span>
            </div>
          </div>

          <div class="residential-details" *ngIf="program.residential">
            <h3>Residential Details</h3>
            <div class="residential-grid">
              <div class="residential-item" *ngIf="program.accommodationDetails">
                <span class="residential-label">Accommodation</span>
                <p>{{ program.accommodationDetails }}</p>
              </div>
              <div class="residential-item" *ngIf="program.mealPlanDetails">
                <span class="residential-label">Meal Plan</span>
                <p>{{ program.mealPlanDetails }}</p>
              </div>
            </div>
          </div>

          <div class="action-section">
            <a [routerLink]="['/soccer', program.id, 'enroll']" class="btn btn-primary btn-lg">
              Enroll Now
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .program-detail {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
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

    .detail-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border: 1px solid #e8e8e8;
    }

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      gap: 1rem;
    }

    .detail-header h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0;
    }

    .age-badge {
      background: #e3f2fd;
      color: #1565c0;
      padding: 0.375rem 1rem;
      border-radius: 16px;
      font-size: 0.8125rem;
      font-weight: 500;
      white-space: nowrap;
    }

    .description {
      color: #555;
      font-size: 1rem;
      line-height: 1.6;
      margin-bottom: 1.5rem;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      margin-bottom: 1.5rem;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .info-label {
      font-size: 0.75rem;
      color: #888;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-value {
      font-size: 1rem;
      color: #333;
      font-weight: 500;
    }

    .info-value.price {
      color: #2e7d32;
      font-weight: 600;
      font-size: 1.25rem;
    }

    .residential-details {
      margin-bottom: 1.5rem;
      padding: 1.5rem;
      background: #fff8e1;
      border-radius: 8px;
      border: 1px solid #ffe082;
    }

    .residential-details h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 1rem;
    }

    .residential-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .residential-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .residential-label {
      font-size: 0.8125rem;
      font-weight: 600;
      color: #555;
    }

    .residential-item p {
      margin: 0;
      font-size: 0.9rem;
      color: #666;
      line-height: 1.4;
    }

    .action-section {
      text-align: center;
      padding-top: 1.5rem;
      border-top: 1px solid #f0f0f0;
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

    .btn-lg {
      padding: 0.875rem 2rem;
      font-size: 1rem;
    }

    .error-message {
      color: #c62828;
      text-align: center;
      padding: 1rem;
      background: #ffebee;
      border-radius: 8px;
    }

    @media (max-width: 600px) {
      .residential-grid {
        grid-template-columns: 1fr;
      }

      .detail-header {
        flex-direction: column;
      }
    }
  `]
})
export class ProgramDetailComponent implements OnInit {
  program: SoccerProgram | null = null;
  loading = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private soccerService: SoccerService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadProgram(id);
    }
  }

  private loadProgram(id: number): void {
    this.loading = true;
    this.error = '';

    this.soccerService.getProgram(id).subscribe({
      next: (program) => {
        this.program = program;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load program details. Please try again later.';
        this.loading = false;
      }
    });
  }
}
