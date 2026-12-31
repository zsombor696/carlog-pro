import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
}

export interface UserProfile {
  id: string;
  email: string;
  created_at: string;
  avatar_url: string | null;
  role?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/auth';

  // Élő felhasználó-állapot a navbarhoz
  currentUser = signal<UserProfile | null>(null);

  register(email: string, password: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/register`, { email, password });
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res) => {
        localStorage.setItem('access_token', res.access_token);
        // Belépés után azonnal betöltjük a profilt a navbarba
        this.getMe().subscribe();
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  logout(): void {
    localStorage.removeItem('access_token');
    this.currentUser.set(null);
  }

  updateEmail(email: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/email`, { email });
  }

  updatePassword(password: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/password`, { password });
  }

  getMe(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/me`).pipe(
      tap((user) => this.currentUser.set(user))
    );
  }

  uploadAvatar(file: File): Observable<{ avatar_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ avatar_url: string }>(`${this.apiUrl}/avatar`, formData).pipe(
      tap((res) => {
        const current = this.currentUser();
        if (current) {
          this.currentUser.set({
            ...current,
            avatar_url: `${res.avatar_url}?t=${Date.now()}`,
          });
        }
      })
    );
  }
  // auth.service.ts (példa)
get isAdmin(): boolean {
  return localStorage.getItem('role') === 'admin';
}

}
