import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="pagination" *ngIf="totalPages > 1" aria-label="Page navigation">
      <button
        class="pagination-btn"
        (click)="onPageChange(currentPage - 1)"
        [disabled]="currentPage === 0"
        aria-label="Previous page">
        &laquo; Previous
      </button>

      <button
        *ngFor="let page of visiblePages"
        class="pagination-btn page-number"
        [class.active]="page === currentPage"
        (click)="onPageChange(page)"
        [attr.aria-label]="'Page ' + (page + 1)"
        [attr.aria-current]="page === currentPage ? 'page' : null">
        {{ page + 1 }}
      </button>

      <button
        class="pagination-btn"
        (click)="onPageChange(currentPage + 1)"
        [disabled]="currentPage >= totalPages - 1"
        aria-label="Next page">
        Next &raquo;
      </button>
    </nav>
  `,
  styles: [`
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.25rem;
      padding: 1rem;
      flex-wrap: wrap;
    }

    .pagination-btn {
      padding: 0.5rem 0.75rem;
      border: 1px solid #ddd;
      background: white;
      color: #3f51b5;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: background-color 0.2s, color 0.2s;
    }

    .pagination-btn:hover:not(:disabled):not(.active) {
      background-color: #e8eaf6;
    }

    .pagination-btn:disabled {
      color: #999;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .pagination-btn.active {
      background-color: #3f51b5;
      color: white;
      border-color: #3f51b5;
    }
  `]
})
export class PaginationComponent implements OnChanges {
  @Input() currentPage = 0;
  @Input() totalPages = 0;
  @Output() pageChange = new EventEmitter<number>();

  visiblePages: number[] = [];

  ngOnChanges(): void {
    this.calculateVisiblePages();
  }

  onPageChange(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.pageChange.emit(page);
    }
  }

  private calculateVisiblePages(): void {
    const maxVisible = 5;
    const pages: number[] = [];

    if (this.totalPages <= maxVisible) {
      for (let i = 0; i < this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(0, this.currentPage - Math.floor(maxVisible / 2));
      const end = Math.min(this.totalPages - 1, start + maxVisible - 1);
      start = Math.max(0, end - maxVisible + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    this.visiblePages = pages;
  }
}
