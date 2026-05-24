import { Routes } from '@angular/router';

export const STUDENT_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'my-courses',
    loadComponent: () => import('./my-courses/my-courses.component').then(m => m.MyCoursesComponent)
  },
  {
    path: 'progress/:courseId',
    loadComponent: () => import('./progress/progress.component').then(m => m.ProgressComponent)
  },
  {
    path: 'progress',
    loadComponent: () => import('./progress/progress.component').then(m => m.ProgressComponent)
  },
  {
    path: 'payment-history',
    loadComponent: () => import('./payment-history/payment-history.component').then(m => m.PaymentHistoryComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];
