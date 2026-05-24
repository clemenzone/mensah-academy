import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { QuizService } from '../../../core/services/quiz.service';
import { AssignmentService } from '../../../core/services/assignment.service';
import { CourseService } from '../../../core/services/course.service';
import { ProgressService } from '../../../core/services/progress.service';
import { AuthService } from '../../../core/services/auth.service';
import { QuestionTypeLabelPipe } from '../../../shared/pipes/question-type-label.pipe';
import { ProgressBarComponent } from '../../../shared/components/progress-bar/progress-bar.component';
import { VideoLesson } from '../../../core/models/course.model';
import {
  Quiz,
  QuizDetail,
  Question,
  QuestionType,
  QuizAnswerRequest,
  QuizAttemptResult
} from '../../../core/models/quiz.model';
import {
  Assignment,
  AssignmentSubmission,
  SubmissionStatus,
  SubmitAssignmentRequest
} from '../../../core/models/assignment.model';

@Component({
  selector: 'app-course-player',
  standalone: true,
  imports: [CommonModule, FormsModule, QuestionTypeLabelPipe, ProgressBarComponent],
  templateUrl: './course-player.component.html',
  styleUrl: './course-player.component.css'
})
export class CoursePlayerComponent implements OnInit, OnDestroy {
  courseId!: number;

  // Tab
  activeTab: 'lessons' | 'quizzes' | 'assignments' = 'lessons';

  // Video lesson state
  lessons: VideoLesson[] = [];
  loadingLessons = false;
  activeLesson: VideoLesson | null = null;
  videoWatchPercentage = 0;
  private videoReportSent = false;

  // Quiz state
  quizzes: Quiz[] = [];
  activeQuiz: QuizDetail | null = null;
  attemptResult: QuizAttemptResult | null = null;
  currentQuestionIndex = 0;
  answers: Record<number, QuizAnswerRequest> = {};
  shortAnswerTexts: Record<number, string> = {};
  timerEnabled = false;
  timeRemaining = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  submitting = false;
  errorMessage = '';

  // Assignment state
  assignments: Assignment[] = [];
  loadingAssignments = false;
  selectedAssignment: Assignment | null = null;
  mySubmission: AssignmentSubmission | null = null;
  submissionData: SubmitAssignmentRequest = { responseText: '', fileUrl: '' };
  submittingAssignment = false;
  assignmentError = '';

  constructor(
    private route: ActivatedRoute,
    private quizService: QuizService,
    private assignmentService: AssignmentService,
    private courseService: CourseService,
    private progressService: ProgressService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadLessons();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  get currentQuestion(): Question {
    return this.activeQuiz!.questions[this.currentQuestionIndex];
  }

  // --- Video Lesson Methods ---

  loadLessons(): void {
    this.loadingLessons = true;
    this.courseService.getCourseLessons(this.courseId).subscribe({
      next: (lessons) => {
        this.lessons = lessons;
        this.loadingLessons = false;
      },
      error: () => {
        this.loadingLessons = false;
      }
    });
  }

  selectLesson(lesson: VideoLesson): void {
    this.activeLesson = lesson;
    this.videoWatchPercentage = 0;
    this.videoReportSent = false;
  }

  backToLessonList(): void {
    this.reportVideoProgress();
    this.activeLesson = null;
  }

  onVideoTimeUpdate(event: Event): void {
    const video = event.target as HTMLVideoElement;
    if (video.duration > 0) {
      this.videoWatchPercentage = (video.currentTime / video.duration) * 100;
    }
  }

  onVideoPause(): void {
    this.reportVideoProgress();
  }

  onVideoEnded(): void {
    this.videoWatchPercentage = 100;
    this.reportVideoProgress();
  }

  private reportVideoProgress(): void {
    if (!this.activeLesson || this.videoReportSent) return;
    if (this.videoWatchPercentage < 1) return;

    this.videoReportSent = true;
    this.progressService.reportVideoWatched({
      courseId: this.courseId,
      lessonId: this.activeLesson.id,
      watchPercentage: Math.round(this.videoWatchPercentage)
    }).subscribe({
      next: () => {
        // Allow re-reporting if user continues watching
        this.videoReportSent = false;
      },
      error: () => {
        this.videoReportSent = false;
      }
    });
  }

  // --- Quiz Methods ---

  loadQuizzes(): void {
    this.quizService.getQuizzes(this.courseId).subscribe({
      next: (quizzes) => this.quizzes = quizzes,
      error: () => this.errorMessage = 'Failed to load quizzes.'
    });
  }

  startQuiz(quiz: Quiz): void {
    this.errorMessage = '';
    this.quizService.getQuiz(this.courseId, quiz.id).subscribe({
      next: (detail) => {
        this.activeQuiz = detail;
        this.currentQuestionIndex = 0;
        this.answers = {};
        this.shortAnswerTexts = {};
        this.attemptResult = null;

        if (detail.timeLimitMinutes && detail.timeLimitMinutes > 0) {
          this.timerEnabled = true;
          this.timeRemaining = detail.timeLimitMinutes * 60;
          this.startTimer();
        } else {
          this.timerEnabled = false;
        }
      },
      error: (err) => {
        if (err.status === 403) {
          this.errorMessage = 'You are not enrolled in this course.';
        } else {
          this.errorMessage = 'Failed to load quiz. You may have already attempted this quiz.';
        }
      }
    });
  }

  selectOption(questionId: number, optionId: number): void {
    this.answers[questionId] = {
      questionId,
      selectedOptionId: optionId,
      shortAnswerText: null
    };
  }

  updateShortAnswer(questionId: number, text: string): void {
    this.answers[questionId] = {
      questionId,
      selectedOptionId: null,
      shortAnswerText: text
    };
  }

  isQuestionAnswered(questionId: number): boolean {
    const answer = this.answers[questionId];
    if (!answer) return false;
    return answer.selectedOptionId !== null ||
      (answer.shortAnswerText !== null && answer.shortAnswerText.trim() !== '');
  }

  nextQuestion(): void {
    if (this.activeQuiz && this.currentQuestionIndex < this.activeQuiz.questions.length - 1) {
      this.currentQuestionIndex++;
    }
  }

  previousQuestion(): void {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
    }
  }

  goToQuestion(index: number): void {
    this.currentQuestionIndex = index;
  }

  submitQuiz(): void {
    if (!this.activeQuiz) return;

    const unanswered = this.activeQuiz.questions.filter(q => !this.isQuestionAnswered(q.id));
    if (unanswered.length > 0) {
      if (!confirm(`You have ${unanswered.length} unanswered question(s). Submit anyway?`)) {
        return;
      }
    }

    this.submitting = true;
    this.stopTimer();

    const answerList: QuizAnswerRequest[] = this.activeQuiz.questions.map(q => {
      const existing = this.answers[q.id];
      return existing || { questionId: q.id, selectedOptionId: null, shortAnswerText: null };
    });

    this.quizService.submitAttempt(this.courseId, this.activeQuiz.id, answerList).subscribe({
      next: (result) => {
        this.attemptResult = result;
        this.activeQuiz = null;
        this.submitting = false;
      },
      error: (err) => {
        this.submitting = false;
        if (err.status === 409 || err.error?.code === 'RETAKE_NOT_ALLOWED') {
          this.errorMessage = 'You have already attempted this quiz and retakes are not allowed.';
        } else {
          this.errorMessage = 'Failed to submit quiz. Please try again.';
        }
      }
    });
  }

  backToQuizList(): void {
    this.attemptResult = null;
    this.activeQuiz = null;
    this.loadQuizzes();
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  private startTimer(): void {
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.submitQuiz();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // --- Assignment Methods ---

  loadAssignments(): void {
    this.loadingAssignments = true;
    this.assignmentError = '';
    this.assignmentService.getAssignments(this.courseId).subscribe({
      next: (assignments) => {
        this.assignments = assignments;
        this.loadingAssignments = false;
      },
      error: () => {
        this.assignmentError = 'Failed to load assignments.';
        this.loadingAssignments = false;
      }
    });
  }

  selectAssignment(assignment: Assignment): void {
    this.selectedAssignment = assignment;
    this.mySubmission = null;
    this.assignmentError = '';
    this.submissionData = { responseText: '', fileUrl: '' };

    // Load submissions to check if student already submitted
    this.assignmentService.getSubmissions(this.courseId, assignment.id).subscribe({
      next: (submissions) => {
        const currentUser = this.authService.currentUser;
        if (currentUser) {
          this.mySubmission = submissions.find(s => s.studentId === currentUser.id) || null;
        }
      },
      error: () => {
        // Student may not have access to all submissions
      }
    });
  }

  backToAssignmentList(): void {
    this.selectedAssignment = null;
    this.mySubmission = null;
    this.assignmentError = '';
  }

  submitAssignment(): void {
    if (!this.submissionData.responseText.trim()) {
      this.assignmentError = 'Please provide a response.';
      return;
    }

    if (this.selectedAssignment?.fileUploadRequired && !this.submissionData.fileUrl?.trim()) {
      this.assignmentError = 'A file URL is required for this assignment.';
      return;
    }

    this.submittingAssignment = true;
    this.assignmentError = '';

    this.assignmentService.submitAssignment(
      this.courseId,
      this.selectedAssignment!.id,
      this.submissionData
    ).subscribe({
      next: (submission) => {
        this.mySubmission = submission;
        this.submittingAssignment = false;
      },
      error: (err) => {
        this.assignmentError = err.error?.message || 'Failed to submit. It may be past the deadline.';
        this.submittingAssignment = false;
      }
    });
  }

  isPastDue(assignment: Assignment): boolean {
    return new Date(assignment.dueDate) < new Date();
  }

  onTabChange(tab: 'lessons' | 'quizzes' | 'assignments'): void {
    this.activeTab = tab;
    if (tab === 'lessons' && this.lessons.length === 0) {
      this.loadLessons();
    }
    if (tab === 'quizzes' && this.quizzes.length === 0) {
      this.loadQuizzes();
    }
    if (tab === 'assignments' && this.assignments.length === 0) {
      this.loadAssignments();
    }
  }
}
