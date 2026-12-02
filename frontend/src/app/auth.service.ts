import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from './api.service';

const AUTH_KEY = 'transport.basicAuth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<AuthResponse | null>(null);

  get token(): string | null {
    return sessionStorage.getItem(AUTH_KEY);
  }

  authenticate(username: string, password: string): Observable<AuthResponse> {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    sessionStorage.setItem(AUTH_KEY, btoa(binary));
    return this.currentUser().pipe(
      tap({
        next: (user) => this.user.set(user),
        error: () => this.clear(),
      }),
    );
  }

  currentUser(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>('/api/auth/me');
  }

  hasRole(...roles: string[]): boolean {
    return roles.some((role) => this.user()?.roles.includes(role));
  }

  clear(): void {
    sessionStorage.removeItem(AUTH_KEY);
    this.user.set(null);
  }
}
