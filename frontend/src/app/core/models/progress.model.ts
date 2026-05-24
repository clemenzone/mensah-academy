export interface CourseProgress {
  courseId: number;
  courseTitle: string;
  completionPercentage: number;
  completedItems: number;
  totalItems: number;
}

export interface VideoWatchedRequest {
  courseId: number;
  lessonId: number;
  watchPercentage: number;
}

export interface GradesSummary {
  courseId: number;
  courseTitle: string;
  assignmentGrades: AssignmentGrade[];
  quizGrades: QuizGrade[];
}

export interface AssignmentGrade {
  assignmentId: number;
  title: string;
  score: number | null;
  maxScore: number;
  status: string;
}

export interface QuizGrade {
  quizId: number;
  title: string;
  score: number | null;
  passingScore: number;
  passed: boolean;
  status: string;
}
