import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Role } from '../models/role.enum';
import { TokenStorageService } from '../services/token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private tokenStorage: TokenStorageService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const requiredRoles = route.data['roles'] as Role[];

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const user = this.tokenStorage.getUser();

    if (!user) {
      return this.router.createUrlTree(['/auth/login']);
    }

    if (requiredRoles.includes(user.role)) {
      return true;
    }

    // Redirect to role-appropriate dashboard
    const dashboardRoute = this.getRoleDashboard(user.role);
    return this.router.createUrlTree([dashboardRoute]);
  }

  private getRoleDashboard(role: Role): string {
    switch (role) {
      case Role.TEACHER:
        return '/teacher/dashboard';
      case Role.ADMIN:
        return '/admin/portal';
      case Role.STUDENT_PARENT:
      default:
        return '/student/dashboard';
    }
  }
}
