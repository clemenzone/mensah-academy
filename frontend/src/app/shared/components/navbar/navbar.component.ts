import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NavigationService, NavItem } from '../../../core/services/navigation.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Primary Fixed Header -->
    <nav class="primary-header" role="navigation" aria-label="Main navigation">
      <div class="header-content">
        <div class="navbar-brand">
          <a routerLink="/" class="brand-link">Mensah Academy</a>
        </div>

        <ul class="navbar-nav" *ngIf="!currentUser">
          <li class="nav-item"><a routerLink="/courses" routerLinkActive="active" class="nav-link">Courses</a></li>
          <li class="nav-item"><a routerLink="/soccer" routerLinkActive="active" class="nav-link">Soccer Academy</a></li>
        </ul>

        <div class="navbar-actions">
          <span *ngIf="currentUser" class="user-greeting">Hi, {{ currentUser.fullName }}</span>
          <a *ngIf="!currentUser"
             routerLink="/auth/login"
             class="btn btn-login">
            Login
          </a>
          <a *ngIf="!currentUser"
             routerLink="/auth/register"
             class="btn btn-signup">
            Sign Up
          </a>
          <button *ngIf="currentUser"
                  (click)="onLogout()"
                  class="btn btn-logout"
                  type="button">
            Logout
          </button>
        </div>
      </div>
    </nav>

    <!-- Secondary User Navigation (only for logged-in users) -->
    <nav class="secondary-header" *ngIf="currentUser && navItems.length > 0" aria-label="User navigation">
      <div class="header-content">
        <ul class="user-nav">
          <li *ngFor="let item of navItems" class="user-nav-item">
            <a [routerLink]="item.route"
               routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: false }"
               class="user-nav-link">
              <span class="material-icons user-nav-icon">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    /* Primary Header - Fixed */
    .primary-header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      background-color: #3f51b5;
      color: white;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
    }

    .header-content {
      display: flex;
      align-items: center;
      padding: 0 1.5rem;
      height: 60px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .navbar-brand {
      flex-shrink: 0;
    }

    .brand-link {
      font-size: 1.25rem;
      font-weight: 700;
      color: white;
      text-decoration: none;
      letter-spacing: -0.25px;
    }

    .navbar-nav {
      display: flex;
      list-style: none;
      margin: 0 0 0 2rem;
      padding: 0;
      gap: 0.25rem;
    }

    .nav-item {
      flex-shrink: 0;
    }

    .nav-link {
      display: flex;
      align-items: center;
      padding: 0.5rem 0.875rem;
      color: rgba(255, 255, 255, 0.85);
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.875rem;
      font-weight: 500;
      transition: background-color 0.2s, color 0.2s;
    }

    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.2);
      color: white;
    }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-left: auto;
      flex-shrink: 0;
    }

    .user-greeting {
      font-size: 0.875rem;
      font-weight: 500;
      opacity: 0.95;
    }

    .btn {
      padding: 0.4rem 1rem;
      border-radius: 4px;
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      border: none;
      transition: all 0.2s;
    }

    .btn-login {
      background-color: transparent;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.5);
    }

    .btn-login:hover {
      background-color: rgba(255, 255, 255, 0.1);
      border-color: white;
    }

    .btn-signup {
      background-color: white;
      color: #3f51b5;
    }

    .btn-signup:hover {
      background-color: #e8eaf6;
    }

    .btn-logout {
      background-color: transparent;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.5);
    }

    .btn-logout:hover {
      background-color: rgba(255, 255, 255, 0.1);
      border-color: white;
    }

    /* Secondary Header - User Nav */
    .secondary-header {
      position: fixed;
      top: 60px;
      left: 0;
      right: 0;
      z-index: 999;
      background-color: #f5f5f5;
      border-bottom: 1px solid #e0e0e0;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    }

    .secondary-header .header-content {
      height: 44px;
      padding: 0 1.5rem;
    }

    .user-nav {
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: 0.25rem;
      overflow-x: auto;
    }

    .user-nav-item {
      flex-shrink: 0;
    }

    .user-nav-link {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.5rem 0.875rem;
      color: #555;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.8125rem;
      font-weight: 500;
      white-space: nowrap;
      transition: all 0.2s;
    }

    .user-nav-link:hover {
      background-color: #e8eaf6;
      color: #3f51b5;
    }

    .user-nav-link.active {
      background-color: #e8eaf6;
      color: #3f51b5;
      font-weight: 600;
    }

    .user-nav-icon {
      font-size: 1.125rem;
    }

    @media (max-width: 768px) {
      .navbar-nav {
        display: none;
      }

      .user-nav {
        gap: 0;
      }

      .user-nav-link {
        padding: 0.5rem 0.625rem;
        font-size: 0.75rem;
      }

      .user-nav-icon {
        font-size: 1rem;
      }
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  navItems: NavItem[] = [];
  currentUser: User | null = null;

  private userSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private navigationService: NavigationService
  ) {}

  ngOnInit(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.navItems = user
        ? this.navigationService.getNavItemsForRole(user.role)
        : [];
    });
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }

  onLogout(): void {
    this.authService.logout();
  }
}
