export interface CourseStats {
  courseId: number;
  courseTitle: string;
  category: string;
  status: string;
  enrolledStudents: number;
  pendingSubmissions: number;
  pendingQuizReviews: number;
  totalAssignments: number;
  totalQuizzes: number;
  totalLessons: number;
}

export interface TeacherDashboard {
  courses: CourseStats[];
  totalEnrolledStudents: number;
  totalPendingSubmissions: number;
  totalPendingQuizReviews: number;
}

export interface PendingSubmission {
  submissionId: number;
  assignmentId: number;
  assignmentTitle: string;
  courseId: number;
  courseTitle: string;
  studentId: number;
  studentName: string;
  submittedAt: string;
}

export interface QuizAnalyticsItem {
  quizId: number;
  quizTitle: string;
  averageScore: number | null;
  attemptCount: number;
}

export interface CourseAnalytics {
  courseId: number;
  courseTitle: string;
  averageQuizScore: number;
  assignmentCompletionRate: number;
  totalQuizAttempts: number;
  totalAssignmentSubmissions: number;
  gradedSubmissions: number;
  quizAnalytics: QuizAnalyticsItem[];
}
