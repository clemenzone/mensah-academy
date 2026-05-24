import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenStorageService } from '../services/token-storage.service';
import { Role } from '../models/role.enum';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.tokenStorage.clear();
          this.router.navigate(['/auth/login']);
        } else if (error.status === 403) {
          // Only redirect to dashboard if user is logged in
          // Don't redirect for public API calls that happen to return 403
          const user = this.tokenStorage.getUser();
          if (user) {
            const currentUrl = this.router.url;
            // Don't redirect if already on a public page (courses, soccer, landing)
            const publicPaths = ['/courses', '/soccer', '/auth', '/'];
            const isPublicPage = publicPaths.some(p => currentUrl.startsWith(p));
            if (!isPublicPage) {
              const dashboardRoute = this.getRoleDashboardRoute(user.role);
              this.router.navigate([dashboardRoute]);
            }
          }
        }
        return throwError(() => error);
      })
    );
  }

  private getRoleDashboardRoute(role: Role | undefined): string {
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
