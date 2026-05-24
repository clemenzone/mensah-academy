import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TeacherDashboardService } from './teacher-dashboard.service';
import { TeacherDashboard, CourseStats, PendingSubmission, CourseAnalytics } from '../models/teacher-dashboard.model';
import { environment } from '@environments/environment';

describe('TeacherDashboardService', () => {
  let service: TeacherDashboardService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiBaseUrl}/teacher`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TeacherDashboardService]
    });
    service = TestBed.inject(TeacherDashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getDashboard', () => {
    it('should fetch teacher dashboard summary', () => {
      const mockDashboard: TeacherDashboard = {
        courses: [
          {
            courseId: 1,
            courseTitle: 'Math 101',
            category: 'Mathematics',
            status: 'PUBLISHED',
            enrolledStudents: 25,
            pendingSubmissions: 3,
            pendingQuizReviews: 2,
            totalAssignments: 5,
            totalQuizzes: 3,
            totalLessons: 10
          }
        ],
        totalEnrolledStudents: 25,
        totalPendingSubmissions: 3,
        totalPendingQuizReviews: 2
      };

      service.getDashboard().subscribe(data => {
        expect(data).toEqual(mockDashboard);
        expect(data.courses.length).toBe(1);
        expect(data.totalEnrolledStudents).toBe(25);
      });

      const req = httpMock.expectOne(`${apiUrl}/dashboard`);
      expect(req.request.method).toBe('GET');
      req.flush(mockDashboard);
    });
  });

  describe('getCourseStats', () => {
    it('should fetch stats for a specific course', () => {
      const mockStats: CourseStats = {
        courseId: 1,
        courseTitle: 'Math 101',
        category: 'Mathematics',
        status: 'PUBLISHED',
        enrolledStudents: 25,
        pendingSubmissions: 3,
        pendingQuizReviews: 2,
        totalAssignments: 5,
        totalQuizzes: 3,
        totalLessons: 10
      };

      service.getCourseStats(1).subscribe(data => {
        expect(data).toEqual(mockStats);
        expect(data.courseId).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/courses/1/stats`);
      expect(req.request.method).toBe('GET');
      req.flush(mockStats);
    });
  });

  describe('getPendingSubmissions', () => {
    it('should fetch all pending submissions', () => {
      const mockSubmissions: PendingSubmission[] = [
        {
          submissionId: 1,
          assignmentId: 10,
          assignmentTitle: 'Homework 1',
          courseId: 1,
          courseTitle: 'Math 101',
          studentId: 5,
          studentName: 'John Doe',
          submittedAt: '2024-01-15T10:30:00'
        },
        {
          submissionId: 2,
          assignmentId: 11,
          assignmentTitle: 'Homework 2',
          courseId: 1,
          courseTitle: 'Math 101',
          studentId: 6,
          studentName: 'Jane Smith',
          submittedAt: '2024-01-16T14:00:00'
        }
      ];

      service.getPendingSubmissions().subscribe(data => {
        expect(data.length).toBe(2);
        expect(data[0].studentName).toBe('John Doe');
        expect(data[1].assignmentTitle).toBe('Homework 2');
      });

      const req = httpMock.expectOne(`${apiUrl}/pending-submissions`);
      expect(req.request.method).toBe('GET');
      req.flush(mockSubmissions);
    });
  });

  describe('getCourseAnalytics', () => {
    it('should fetch analytics for a specific course', () => {
      const mockAnalytics: CourseAnalytics = {
        courseId: 1,
        courseTitle: 'Math 101',
        averageQuizScore: 78.5,
        assignmentCompletionRate: 85.0,
        totalQuizAttempts: 50,
        totalAssignmentSubmissions: 40,
        gradedSubmissions: 35,
        quizAnalytics: [
          {
            quizId: 1,
            quizTitle: 'Chapter 1 Quiz',
            averageScore: 82.3,
            attemptCount: 25
          },
          {
            quizId: 2,
            quizTitle: 'Chapter 2 Quiz',
            averageScore: 74.7,
            attemptCount: 25
          }
        ]
      };

      service.getCourseAnalytics(1).subscribe(data => {
        expect(data).toEqual(mockAnalytics);
        expect(data.averageQuizScore).toBe(78.5);
        expect(data.quizAnalytics.length).toBe(2);
      });

      const req = httpMock.expectOne(`${apiUrl}/courses/1/analytics`);
      expect(req.request.method).toBe('GET');
      req.flush(mockAnalytics);
    });
  });
});
