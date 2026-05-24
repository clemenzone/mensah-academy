import { TestBed } from '@angular/core/testing';
import { NavigationService, NavItem } from './navigation.service';
import { Role } from '../models/role.enum';

describe('NavigationService', () => {
  let service: NavigationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NavigationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('STUDENT_PARENT navigation', () => {
    let items: NavItem[];

    beforeEach(() => {
      items = service.getNavItemsForRole(Role.STUDENT_PARENT);
    });

    it('should return 5 nav items', () => {
      expect(items.length).toBe(5);
    });

    it('should include Course Catalog with route /courses', () => {
      expect(items[0]).toEqual(jasmine.objectContaining({ label: 'Course Catalog', route: '/courses' }));
    });

    it('should include My Courses with route /student/my-courses', () => {
      expect(items[1]).toEqual(jasmine.objectContaining({ label: 'My Courses', route: '/student/my-courses' }));
    });

    it('should include Progress with route /student/progress', () => {
      expect(items[2]).toEqual(jasmine.objectContaining({ label: 'Progress', route: '/student/progress' }));
    });

    it('should include Payment History with route /student/payments', () => {
      expect(items[3]).toEqual(jasmine.objectContaining({ label: 'Payment History', route: '/student/payments' }));
    });

    it('should include Soccer Academy with route /soccer', () => {
      expect(items[4]).toEqual(jasmine.objectContaining({ label: 'Soccer Academy', route: '/soccer' }));
    });
  });

  describe('TEACHER navigation', () => {
    let items: NavItem[];

    beforeEach(() => {
      items = service.getNavItemsForRole(Role.TEACHER);
    });

    it('should return 3 nav items', () => {
      expect(items.length).toBe(3);
    });

    it('should include Dashboard with route /teacher/dashboard', () => {
      expect(items[0]).toEqual(jasmine.objectContaining({ label: 'Dashboard', route: '/teacher/dashboard' }));
    });

    it('should include My Courses with route /teacher/courses', () => {
      expect(items[1]).toEqual(jasmine.objectContaining({ label: 'My Courses', route: '/teacher/courses' }));
    });

    it('should include Create Course with route /teacher/courses/new', () => {
      expect(items[2]).toEqual(jasmine.objectContaining({ label: 'Create Course', route: '/teacher/courses/new' }));
    });
  });

  describe('ADMIN navigation', () => {
    let items: NavItem[];

    beforeEach(() => {
      items = service.getNavItemsForRole(Role.ADMIN);
    });

    it('should return 5 nav items', () => {
      expect(items.length).toBe(5);
    });

    it('should include Admin Portal with route /admin/portal', () => {
      expect(items[0]).toEqual(jasmine.objectContaining({ label: 'Admin Portal', route: '/admin/portal' }));
    });

    it('should include User Management with route /admin/users', () => {
      expect(items[1]).toEqual(jasmine.objectContaining({ label: 'User Management', route: '/admin/users' }));
    });

    it('should include Course Management with route /admin/courses', () => {
      expect(items[2]).toEqual(jasmine.objectContaining({ label: 'Course Management', route: '/admin/courses' }));
    });

    it('should include Payments with route /admin/payments', () => {
      expect(items[3]).toEqual(jasmine.objectContaining({ label: 'Payments', route: '/admin/payments' }));
    });

    it('should include Soccer Management with route /admin/soccer', () => {
      expect(items[4]).toEqual(jasmine.objectContaining({ label: 'Soccer Management', route: '/admin/soccer' }));
    });
  });

  it('should return empty array for unknown role', () => {
    const items = service.getNavItemsForRole('UNKNOWN' as Role);
    expect(items).toEqual([]);
  });
});
