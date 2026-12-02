import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  get canManage(): boolean {
    return this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR');
  }

  get canViewStatistics(): boolean {
    return this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER');
  }

  get isAdmin(): boolean {
    return this.auth.hasRole('ROLE_ADMIN');
  }

  logout(): void {
    this.auth.clear();
    void this.router.navigateByUrl('/login');
  }
}
