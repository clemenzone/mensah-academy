import { Routes } from '@angular/router';

export const TEACHER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.TeacherDashboardComponent)
  },
  {
    path: 'courses/create',
    loadComponent: () => import('./course-management/course-management.component').then(m => m.CourseManagementComponent)
  },
  {
    path: 'courses/:id/lessons',
    loadComponent: () => import('./lesson-management/lesson-management.component').then(m => m.LessonManagementComponent)
  },
  {
    path: 'courses/:id/assignments',
    loadComponent: () => import('./assignment-management/assignment-management.component').then(m => m.AssignmentManagementComponent)
  },
  {
    path: 'courses/:id/quizzes',
    loadComponent: () => import('./quiz-management/quiz-management.component').then(m => m.QuizManagementComponent)
  },
  {
    path: 'courses/:id/analytics',
    loadComponent: () => import('./analytics/analytics.component').then(m => m.AnalyticsComponent)
  },
  {
    path: 'courses',
    loadComponent: () => import('./course-management/course-management.component').then(m => m.CourseManagementComponent)
  },
  {
    path: 'grading',
    loadComponent: () => import('./grading/grading.component').then(m => m.GradingComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];
