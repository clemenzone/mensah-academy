import { Injectable } from '@angular/core';
import { Role } from '../models/role.enum';

export interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  getNavItemsForRole(role: Role): NavItem[] {
    switch (role) {
      case Role.STUDENT_PARENT:
        return [
          { label: 'Course Catalog', route: '/courses', icon: 'library_books' },
          { label: 'My Courses', route: '/student/my-courses', icon: 'school' },
          { label: 'Progress', route: '/student/progress', icon: 'trending_up' },
          { label: 'Payment History', route: '/student/payment-history', icon: 'receipt' },
          { label: 'Soccer Academy', route: '/soccer', icon: 'sports_soccer' }
        ];
      case Role.TEACHER:
        return [
          { label: 'Dashboard', route: '/teacher/dashboard', icon: 'dashboard' },
          { label: 'My Courses', route: '/teacher/courses', icon: 'library_books' },
          { label: 'Create Course', route: '/teacher/courses/create', icon: 'add_circle' }
        ];
      case Role.ADMIN:
        return [
          { label: 'Admin Portal', route: '/admin/portal', icon: 'admin_panel_settings' },
          { label: 'User Management', route: '/admin/users', icon: 'people' },
          { label: 'Course Management', route: '/admin/courses', icon: 'library_books' },
          { label: 'Payments', route: '/admin/payments', icon: 'payments' },
          { label: 'Soccer Management', route: '/admin/soccer', icon: 'sports_soccer' }
        ];
      default:
        return [];
    }
  }
}
