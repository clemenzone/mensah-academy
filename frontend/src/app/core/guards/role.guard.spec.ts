import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { RoleGuard } from './role.guard';
import { TokenStorageService } from '../services/token-storage.service';
import { Role } from '../models/role.enum';
import { User } from '../models/user.model';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let tokenStorageSpy: jasmine.SpyObj<TokenStorageService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockUser = (role: Role): User => ({
    id: 1,
    email: 'test@example.com',
    fullName: 'Test User',
    role,
    emailVerified: true,
    suspended: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  });

  const createRoute = (roles: Role[]): ActivatedRouteSnapshot => {
    return { data: { roles } } as unknown as ActivatedRouteSnapshot;
  };

  beforeEach(() => {
    tokenStorageSpy = jasmine.createSpyObj('TokenStorageService', ['getUser']);
    routerSpy = jasmine.createSpyObj('Router', ['createUrlTree']);
    routerSpy.createUrlTree.and.returnValue({} as any);

    TestBed.configureTestingModule({
      providers: [
        RoleGuard,
        { provide: TokenStorageService, useValue: tokenStorageSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(RoleGuard);
  });

  it('should allow access when no roles are required', () => {
    const route = { data: {} } as unknown as ActivatedRouteSnapshot;
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.STUDENT_PARENT));
    expect(guard.canActivate(route)).toBe(true);
  });

  it('should allow access when user has a required role', () => {
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.TEACHER));
    const route = createRoute([Role.TEACHER]);
    expect(guard.canActivate(route)).toBe(true);
  });

  it('should allow access when user has one of multiple required roles', () => {
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.ADMIN));
    const route = createRoute([Role.TEACHER, Role.ADMIN]);
    expect(guard.canActivate(route)).toBe(true);
  });

  it('should redirect to login when no user is found', () => {
    tokenStorageSpy.getUser.and.returnValue(null);
    const route = createRoute([Role.TEACHER]);
    guard.canActivate(route);
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/auth/login']);
  });

  it('should redirect STUDENT_PARENT to /student/dashboard when unauthorized', () => {
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.STUDENT_PARENT));
    const route = createRoute([Role.ADMIN]);
    guard.canActivate(route);
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/student/dashboard']);
  });

  it('should redirect TEACHER to /teacher/dashboard when unauthorized', () => {
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.TEACHER));
    const route = createRoute([Role.ADMIN]);
    guard.canActivate(route);
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/teacher/dashboard']);
  });

  it('should redirect ADMIN to /admin/portal when unauthorized', () => {
    tokenStorageSpy.getUser.and.returnValue(mockUser(Role.ADMIN));
    const route = createRoute([Role.TEACHER]);
    guard.canActivate(route);
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/admin/portal']);
  });
});
