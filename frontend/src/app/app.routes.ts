import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'login', loadComponent: () => import('./auth-page').then((m) => m.AuthPage), data: { mode: 'login' } },
  { path: 'register', loadComponent: () => import('./auth-page').then((m) => m.AuthPage), data: { mode: 'register' } },
  { path: 'dashboard', loadComponent: () => import('./dashboard-page').then((m) => m.DashboardPage), canActivate: [authGuard] },
  { path: 'statistiques', loadComponent: () => import('./statistics-page').then((m) => m.StatisticsPage), canActivate: [authGuard], data: { roles: ['ROLE_ADMIN', 'ROLE_MANAGER'] } },
  { path: 'parametres', loadComponent: () => import('./settings-page').then((m) => m.SettingsPage), canActivate: [authGuard], data: { roles: ['ROLE_ADMIN'] } },
  { path: 'incidents', loadComponent: () => import('./incidents-page').then((m) => m.IncidentsPage), canActivate: [authGuard], data: { roles: ['ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR'] } },
  { path: 'missions/new', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard], data: { resource: 'missions' } },
  { path: 'missions/:id/edit', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard], data: { resource: 'missions' } },
  { path: 'missions/:id', loadComponent: () => import('./mission-detail-page').then((m) => m.MissionDetailPage), canActivate: [authGuard] },
  { path: 'missions', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard], data: { resource: 'missions' } },
  { path: ':resource/new', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard] },
  { path: ':resource/:id/edit', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard] },
  { path: ':resource', loadComponent: () => import('./resource-page').then((m) => m.ResourcePage), canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' },
];
