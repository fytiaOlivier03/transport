import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthPage } from './auth-page';
import { DashboardPage } from './dashboard-page';
import { IncidentsPage } from './incidents-page';
import { MissionDetailPage } from './mission-detail-page';
import { ResourcePage } from './resource-page';
import { SettingsPage } from './settings-page';
import { StatisticsPage } from './statistics-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'login', component: AuthPage, data: { mode: 'login' } },
  { path: 'register', component: AuthPage, data: { mode: 'register' } },
  { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
  { path: 'statistiques', component: StatisticsPage, canActivate: [authGuard], data: { roles: ['ROLE_ADMIN', 'ROLE_MANAGER'] } },
  { path: 'parametres', component: SettingsPage, canActivate: [authGuard], data: { roles: ['ROLE_ADMIN'] } },
  { path: 'incidents', component: IncidentsPage, canActivate: [authGuard], data: { roles: ['ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR'] } },
  { path: 'missions/new', component: ResourcePage, canActivate: [authGuard], data: { resource: 'missions' } },
  { path: 'missions/:id/edit', component: ResourcePage, canActivate: [authGuard], data: { resource: 'missions' } },
  { path: 'missions/:id', component: MissionDetailPage, canActivate: [authGuard] },
  { path: 'missions', component: ResourcePage, canActivate: [authGuard], data: { resource: 'missions' } },
  { path: ':resource/new', component: ResourcePage, canActivate: [authGuard] },
  { path: ':resource/:id/edit', component: ResourcePage, canActivate: [authGuard] },
  { path: ':resource', component: ResourcePage, canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' },
];
