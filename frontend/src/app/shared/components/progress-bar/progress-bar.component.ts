import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-container" [style.height.px]="height">
      <div class="progress-fill"
           [style.width.%]="clampedValue"
           [style.background-color]="barColor"
           [style.border-radius.px]="height / 2">
        <span class="progress-label" *ngIf="showLabel && clampedValue > 15">
          {{ clampedValue | number:'1.0-0' }}%
        </span>
      </div>
    </div>
    <span class="progress-label-outside" *ngIf="showLabel && clampedValue <= 15">
      {{ clampedValue | number:'1.0-0' }}%
    </span>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    .progress-container {
      width: 100%;
      background-color: #e0e0e0;
      border-radius: 10px;
      overflow: hidden;
      position: relative;
    }
    .progress-fill {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: width 0.4s ease;
      min-width: 0;
    }
    .progress-label {
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .progress-label-outside {
      color: #555;
      font-size: 0.75rem;
      font-weight: 500;
      margin-top: 2px;
      display: inline-block;
    }
  `]
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() showLabel = true;
  @Input() height = 20;
  @Input() color = '';

  get clampedValue(): number {
    return Math.max(0, Math.min(100, this.value));
  }

  get barColor(): string {
    if (this.color) return this.color;
    if (this.clampedValue >= 80) return '#4caf50';
    if (this.clampedValue >= 50) return '#ff9800';
    return '#3f51b5';
  }
}
