import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '@environments/environment';
import { TokenStorageService } from './token-storage.service';
import { User } from '../models/user.model';
import { Router } from '@angular/router';

export interface AuthResponse {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorageService,
    private router: Router
  ) {
    const storedUser = this.tokenStorage.getUser();
    if (storedUser) {
      this.currentUserSubject.next(storedUser);
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.tokenStorage.isLoggedIn();
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(response => {
        const user: User = {
          id: response.userId,
          email: response.email,
          fullName: response.fullName,
          role: response.role as any
        };
        this.tokenStorage.setToken(response.token);
        this.tokenStorage.setUser(user);
        this.currentUserSubject.next(user);
      })
    );
  }

  register(email: string, password: string, fullName: string, role: string = 'STUDENT_PARENT'): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { email, password, fullName, role }).pipe(
      tap(response => {
        const user: User = {
          id: response.userId,
          email: response.email,
          fullName: response.fullName,
          role: response.role as any
        };
        this.tokenStorage.setToken(response.token);
        this.tokenStorage.setUser(user);
        this.currentUserSubject.next(user);
      })
    );
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      complete: () => this.clearSession(),
      error: () => this.clearSession()
    });
  }

  verifyEmail(token: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/verify-email`, { token });
  }

  private clearSession(): void {
    this.tokenStorage.clear();
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }
}
