export interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  status: CourseStatus;
  teacherId: number;
  teacherName: string;
  createdAt: string;
  updatedAt: string;
}

export enum CourseStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED'
}

export interface VideoLesson {
  id: number;
  courseId: number;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  orderPosition: number;
  status: LessonStatus;
  createdAt: string;
}

export enum LessonStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED'
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
