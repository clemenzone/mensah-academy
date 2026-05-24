import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { NavbarComponent } from './navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { NavigationService, NavItem } from '../../../core/services/navigation.service';
import { User } from '../../../core/models/user.model';
import { Role } from '../../../core/models/role.enum';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let navigationServiceSpy: jasmine.SpyObj<NavigationService>;
  let currentUserSubject: BehaviorSubject<User | null>;

  const mockUser: User = {
    id: 1,
    email: 'student@example.com',
    fullName: 'Test Student',
    role: Role.STUDENT_PARENT,
    emailVerified: true,
    suspended: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  };

  const mockNavItems: NavItem[] = [
    { label: 'Course Catalog', route: '/courses', icon: 'library_books' },
    { label: 'My Courses', route: '/student/my-courses', icon: 'school' }
  ];

  beforeEach(async () => {
    currentUserSubject = new BehaviorSubject<User | null>(null);
    authServiceSpy = jasmine.createSpyObj('AuthService', ['logout'], {
      currentUser$: currentUserSubject.asObservable()
    });
    navigationServiceSpy = jasmine.createSpyObj('NavigationService', ['getNavItemsForRole']);
    navigationServiceSpy.getNavItemsForRole.and.returnValue(mockNavItems);

    await TestBed.configureTestingModule({
      imports: [NavbarComponent, RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: NavigationService, useValue: navigationServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show login button when no user is logged in', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.btn-login')).toBeTruthy();
    expect(compiled.querySelector('.btn-logout')).toBeNull();
  });

  it('should show no nav items when no user is logged in', () => {
    expect(component.navItems).toEqual([]);
  });

  it('should show nav items when user is logged in', () => {
    currentUserSubject.next(mockUser);
    fixture.detectChanges();

    expect(navigationServiceSpy.getNavItemsForRole).toHaveBeenCalledWith(Role.STUDENT_PARENT);
    expect(component.navItems).toEqual(mockNavItems);
  });

  it('should show user name and logout button when logged in', () => {
    currentUserSubject.next(mockUser);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.user-name')?.textContent).toContain('Test Student');
    expect(compiled.querySelector('.btn-logout')).toBeTruthy();
    expect(compiled.querySelector('.btn-login')).toBeNull();
  });

  it('should call authService.logout when logout button is clicked', () => {
    currentUserSubject.next(mockUser);
    fixture.detectChanges();

    const logoutBtn = fixture.nativeElement.querySelector('.btn-logout') as HTMLButtonElement;
    logoutBtn.click();

    expect(authServiceSpy.logout).toHaveBeenCalled();
  });

  it('should display the brand name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-link')?.textContent).toContain('Mensah Academy');
  });

  it('should render nav links with correct routes', () => {
    currentUserSubject.next(mockUser);
    fixture.detectChanges();

    const navLinks = fixture.nativeElement.querySelectorAll('.nav-link');
    expect(navLinks.length).toBe(2);
  });

  it('should clear nav items when user logs out', () => {
    currentUserSubject.next(mockUser);
    fixture.detectChanges();
    expect(component.navItems.length).toBeGreaterThan(0);

    currentUserSubject.next(null);
    fixture.detectChanges();
    expect(component.navItems).toEqual([]);
  });
});
