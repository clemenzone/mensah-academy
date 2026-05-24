export interface Enrollment {
  id: number;
  courseId: number;
  courseTitle: string;
  enrolledAt: string;
}

export interface Transaction {
  id: number;
  amount: number;
  currency: string;
  status: TransactionStatus;
  type: TransactionType;
  courseName: string;
  createdAt: string;
}

export enum TransactionStatus {
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  PENDING = 'PENDING'
}

export enum TransactionType {
  COURSE_ENROLLMENT = 'COURSE_ENROLLMENT',
  SOCCER_PROGRAM = 'SOCCER_PROGRAM'
}

export interface CheckoutSessionResponse {
  sessionUrl: string;
}
