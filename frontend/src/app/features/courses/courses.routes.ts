import { Routes } from '@angular/router';

export const COURSES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./course-catalog/course-catalog.component').then(m => m.CourseCatalogComponent)
  },
  {
    path: 'search',
    loadComponent: () => import('./course-search/course-search.component').then(m => m.CourseSearchComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./course-detail/course-detail.component').then(m => m.CourseDetailComponent)
  },
  {
    path: ':id/player',
    loadComponent: () => import('./course-player/course-player.component').then(m => m.CoursePlayerComponent)
  }
];
