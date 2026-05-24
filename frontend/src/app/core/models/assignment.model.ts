export interface Assignment {
  id: number;
  courseId: number;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
  fileUploadRequired: boolean;
  createdAt: string;
}

export interface CreateAssignmentRequest {
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
  fileUploadRequired: boolean;
}

export interface SubmitAssignmentRequest {
  responseText: string;
  fileUrl?: string;
}

export interface GradeRequest {
  score: number;
  feedback: string;
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  studentName: string;
  responseText: string;
  fileUrl: string;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  submittedAt: string;
  gradedAt: string | null;
}

export enum SubmissionStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  GRADED = 'GRADED'
}
