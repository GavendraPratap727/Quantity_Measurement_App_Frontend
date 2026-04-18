import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  email?: string;
  name: string;
  isGuest: boolean;
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiBaseUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private getUserFromStorage(): User | null {
    const user = localStorage.getItem('qma_current_user');
    return user ? JSON.parse(user) : null;
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/api/auth/login`, { email, password });
  }

  signup(name: string, email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/api/auth/signup`, { name, email, password });
  }

  loginAsGuest(): void {
    const guestUser: User = {
      name: 'Guest User',
      isGuest: true
    };
    this.setCurrentUser(guestUser);
    this.router.navigate(['/dashboard']);
  }

  setCurrentUser(user: User): void {
    localStorage.setItem('qma_current_user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  setAuthToken(token: string): void {
    localStorage.setItem('qma_auth_token', token);
  }

  getAuthToken(): string | null {
    return localStorage.getItem('qma_auth_token');
  }

  isAuthenticated(): boolean {
    const token = this.getAuthToken();
    const user = this.getUserFromStorage();
    return !!(token && user && !user.isGuest);
  }

  isGuest(): boolean {
    const user = this.getUserFromStorage();
    return user ? user.isGuest : false;
  }

  logout(): void {
    localStorage.removeItem('qma_current_user');
    localStorage.removeItem('qma_auth_token');
    localStorage.removeItem('qma_history');
    this.currentUserSubject.next(null);
    this.router.navigate(['/']);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }
}
