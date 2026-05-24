import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'portal',
    loadComponent: () => import('./portal/portal.component').then(m => m.PortalComponent)
  },
  {
    path: 'users',
    loadComponent: () => import('./user-management/user-management.component').then(m => m.UserManagementComponent)
  },
  {
    path: 'courses',
    loadComponent: () => import('./course-oversight/course-oversight.component').then(m => m.CourseOversightComponent)
  },
  {
    path: 'payments',
    loadComponent: () => import('./payment-management/payment-management.component').then(m => m.PaymentManagementComponent)
  },
  {
    path: 'soccer',
    loadComponent: () => import('./soccer-management/soccer-management.component').then(m => m.SoccerManagementComponent)
  },
  {
    path: '',
    redirectTo: 'portal',
    pathMatch: 'full'
  }
];
