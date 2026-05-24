import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CourseService } from './course.service';
import { Course, Page, VideoLesson, CourseStatus, LessonStatus } from '../models/course.model';
import { environment } from '@environments/environment';

describe('CourseService', () => {
  let service: CourseService;
  let httpMock: HttpTestingController;

  const mockCourse: Course = {
    id: 1,
    title: 'Angular Basics',
    description: 'Learn Angular from scratch',
    category: 'Programming',
    price: 49.99,
    status: CourseStatus.PUBLISHED,
    teacherId: 10,
    teacherName: 'John Doe',
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-01-01T00:00:00'
  };

  const mockPage: Page<Course> = {
    content: [mockCourse],
    totalElements: 1,
    totalPages: 1,
    size: 10,
    number: 0,
    first: true,
    last: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CourseService]
    });
    service = TestBed.inject(CourseService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should list courses with pagination params', () => {
    service.listCourses(0, 10).subscribe(page => {
      expect(page.content.length).toBe(1);
      expect(page.content[0].title).toBe('Angular Basics');
      expect(page.totalPages).toBe(1);
    });

    const req = httpMock.expectOne(
      `${environment.apiBaseUrl}/courses?page=0&size=10`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockPage);
  });

  it('should get a single course by ID', () => {
    service.getCourse(1).subscribe(course => {
      expect(course.id).toBe(1);
      expect(course.title).toBe('Angular Basics');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/courses/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCourse);
  });

  it('should search courses with query and pagination', () => {
    service.searchCourses('Angular', 0, 10).subscribe(page => {
      expect(page.content.length).toBe(1);
      expect(page.content[0].title).toContain('Angular');
    });

    const req = httpMock.expectOne(
      `${environment.apiBaseUrl}/courses/search?query=Angular&page=0&size=10`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockPage);
  });

  it('should get course lessons', () => {
    const mockLessons: VideoLesson[] = [
      {
        id: 1,
        courseId: 1,
        title: 'Introduction',
        description: 'Getting started',
        videoUrl: 'https://example.com/video1',
        durationSeconds: 600,
        orderPosition: 1,
        status: LessonStatus.PUBLISHED,
        createdAt: '2024-01-01T00:00:00'
      }
    ];

    service.getCourseLessons(1).subscribe(lessons => {
      expect(lessons.length).toBe(1);
      expect(lessons[0].title).toBe('Introduction');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/courses/1/lessons`);
    expect(req.request.method).toBe('GET');
    req.flush(mockLessons);
  });
});
