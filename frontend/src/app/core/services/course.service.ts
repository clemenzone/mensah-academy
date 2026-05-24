import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Course, Page, VideoLesson } from '../models/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly apiUrl = `${environment.apiBaseUrl}/courses`;

  constructor(private http: HttpClient) {}

  /**
   * List all published courses with pagination.
   */
  listCourses(page: number = 0, size: number = 10): Observable<Page<Course>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Course>>(this.apiUrl, { params });
  }

  /**
   * Get a single course by ID.
   */
  getCourse(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.apiUrl}/${id}`);
  }

  /**
   * Search courses by title or category.
   */
  searchCourses(query: string, page: number = 0, size: number = 10): Observable<Page<Course>> {
    const params = new HttpParams()
      .set('query', query)
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Course>>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Get lessons for a course.
   */
  getCourseLessons(courseId: number): Observable<VideoLesson[]> {
    return this.http.get<VideoLesson[]>(`${this.apiUrl}/${courseId}/lessons`);
  }

  /**
   * Get the current teacher's courses.
   */
  getTeacherCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.apiUrl}/my-courses`);
  }
}
