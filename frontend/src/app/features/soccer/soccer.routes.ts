import { Routes } from '@angular/router';

export const SOCCER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./programs-list/programs-list.component').then(m => m.ProgramsListComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./program-detail/program-detail.component').then(m => m.ProgramDetailComponent)
  },
  {
    path: ':id/enroll',
    loadComponent: () => import('./enrollment-form/enrollment-form.component').then(m => m.EnrollmentFormComponent)
  }
];
