import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  let component: PaginationComponent;
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render when totalPages is 1 or less', () => {
    component.totalPages = 1;
    component.currentPage = 0;
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav');
    expect(nav).toBeNull();
  });

  it('should render when totalPages is greater than 1', () => {
    component.totalPages = 3;
    component.currentPage = 0;
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav');
    expect(nav).toBeTruthy();
  });

  it('should emit pageChange event on page change', () => {
    spyOn(component.pageChange, 'emit');
    component.totalPages = 5;
    component.currentPage = 2;
    fixture.detectChanges();

    component.onPageChange(3);
    expect(component.pageChange.emit).toHaveBeenCalledWith(3);
  });

  it('should not emit for invalid page numbers', () => {
    spyOn(component.pageChange, 'emit');
    component.totalPages = 5;
    component.currentPage = 0;
    fixture.detectChanges();

    component.onPageChange(-1);
    expect(component.pageChange.emit).not.toHaveBeenCalled();

    component.onPageChange(5);
    expect(component.pageChange.emit).not.toHaveBeenCalled();
  });

  it('should calculate visible pages correctly for small page counts', () => {
    component.totalPages = 3;
    component.currentPage = 0;
    component.ngOnChanges();

    expect(component.visiblePages).toEqual([0, 1, 2]);
  });

  it('should calculate visible pages correctly for large page counts', () => {
    component.totalPages = 10;
    component.currentPage = 5;
    component.ngOnChanges();

    expect(component.visiblePages.length).toBe(5);
    expect(component.visiblePages).toContain(5);
  });

  it('should disable previous button on first page', () => {
    component.totalPages = 5;
    component.currentPage = 0;
    fixture.detectChanges();

    const prevBtn = fixture.nativeElement.querySelector('button[aria-label="Previous page"]');
    expect(prevBtn.disabled).toBeTrue();
  });

  it('should disable next button on last page', () => {
    component.totalPages = 5;
    component.currentPage = 4;
    fixture.detectChanges();

    const nextBtn = fixture.nativeElement.querySelector('button[aria-label="Next page"]');
    expect(nextBtn.disabled).toBeTrue();
  });
});
