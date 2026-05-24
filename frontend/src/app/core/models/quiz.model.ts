export interface Quiz {
  id: number;
  title: string;
  timeLimitMinutes: number | null;
  passingScore: number;
  allowRetakes: boolean;
}

export interface QuizDetail extends Quiz {
  questions: Question[];
}

export interface Question {
  id: number;
  questionText: string;
  type: QuestionType;
  points: number;
  orderPosition: number;
  answerOptions: AnswerOption[];
}

export interface AnswerOption {
  id: number;
  optionText: string;
  correct?: boolean; // Only available in teacher context
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  SHORT_ANSWER = 'SHORT_ANSWER'
}

export interface CreateQuizRequest {
  title: string;
  timeLimitMinutes: number | null;
  passingScore: number;
  allowRetakes: boolean;
  questions: CreateQuestionRequest[];
}

export interface CreateQuestionRequest {
  questionText: string;
  type: QuestionType;
  points: number;
  orderPosition: number;
  answerOptions: CreateAnswerOptionRequest[];
}

export interface CreateAnswerOptionRequest {
  optionText: string;
  correct: boolean;
}

export interface QuizAnswerRequest {
  questionId: number;
  selectedOptionId: number | null;
  shortAnswerText: string | null;
}

export interface QuizAttemptResult {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  totalScore: number;
  passingScore: number;
  passed: boolean;
  status: AttemptStatus;
  submittedAt: string;
  answers: AnswerResult[];
}

export interface AnswerResult {
  questionId: number;
  questionText: string;
  correct: boolean;
  pointsAwarded: number;
  status: string;
}

export enum AttemptStatus {
  COMPLETED = 'COMPLETED',
  PENDING_REVIEW = 'PENDING_REVIEW'
}

export interface QuizAttemptSummary {
  id: number;
  studentId: number;
  studentName: string;
  totalScore: number;
  passed: boolean;
  status: string;
  submittedAt: string;
}

export interface GradeShortAnswerRequest {
  pointsAwarded: number;
  correct: boolean;
}
