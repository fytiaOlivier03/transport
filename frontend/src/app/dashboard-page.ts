import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, Dashboard, Mission, PageResponse } from './api.service';
import { AuthService } from './auth.service';
import { errorMessage } from './error-message';

@Component({
  selector: 'app-dashboard-page',
  imports: [DecimalPipe, RouterLink],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">VOTRE ACTIVITÉ</span>
        <h1>Vue d’ensemble</h1>
        <p>Un aperçu en temps réel de votre activité transport.</p>
      </div>
      <a class="button primary" routerLink="/missions/new">＋ Nouvelle mission</a>
    </div>

    @if (error()) { <div class="notice danger" role="alert">{{ error() }}</div> }
    @if (dashboard(); as stats) {
      <div class="metric-grid">
        <article class="metric-card">
          <div class="metric-top">
            <span>Missions en attente</span>
            <span class="metric-icon amber">⇄</span>
          </div>
          <strong>{{ stats.missionsEnAttente }}</strong>
          <small>À attribuer</small>
        </article>

        <article class="metric-card">
          <div class="metric-top">
            <span>Missions en cours</span>
            <span class="metric-icon blue">◷</span>
          </div>
          <strong>{{ stats.missionsEnCours }}</strong>
          <small>En traitement</small>
        </article>

        <article class="metric-card">
          <div class="metric-top">
            <span>Terminées aujourd’hui</span>
            <span class="metric-icon green">✓</span>
          </div>
          <strong>{{ stats.missionsTermineesAujourdhui }}</strong>
          <small>Livrées ou réalisées</small>
        </article>

        <article class="metric-card">
          <div class="metric-top">
            <span>Chiffre d’affaires</span>
            <span class="metric-icon violet">Ar</span>
          </div>
          <strong>{{ stats.chiffreAffairesAujourdhui | number:'1.0-0' }}</strong>
          <small>Aujourd’hui · Ariary</small>
        </article>
      </div>

      <div class="dashboard-lower">
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>Missions à attribuer</h2>
              <p>Les prochaines missions en attente de chauffeur</p>
            </div>
            <a routerLink="/missions" class="text-link">Toutes les missions →</a>
          </div>

          @if (pending().length) {
            <div class="table-wrap"><table><thead><tr><th>Référence</th><th>Type</th><th>Client</th><th>Départ → destination</th><th>Priorité</th><th></th></tr></thead><tbody>
              @for (mission of pending(); track mission.id) {
                <tr><td><strong>{{ mission.numero }}</strong></td><td>{{ mission.type }}</td><td>{{ mission.clientNom }}</td><td>{{ mission.adresseDepart }} → {{ mission.adresseDestination }}</td><td><span class="badge" [class.badge-warn]="mission.priorite !== 'NORMALE'">{{ mission.priorite }}</span></td><td><a class="text-link" [routerLink]="['/missions', mission.id]">Ouvrir</a></td></tr>
              }
            </tbody></table></div>
          } @else { <div class="empty-state">Aucune mission en attente.</div> }
        </section>
        <aside class="panel team-panel">
          <div class="panel-heading"><div><h2>Ressources disponibles</h2><p>Équipes prêtes à partir</p></div></div>
          <a class="resource-stat" routerLink="/chauffeurs"><span class="resource-icon blue">♙</span><span><strong>Chauffeurs</strong><small>Disponibles maintenant</small></span><b>{{ stats.chauffeursDisponibles }}<small> / {{ stats.chauffeursTotal }}</small></b></a>
          <a class="resource-stat" routerLink="/vehicules"><span class="resource-icon green">▰</span><span><strong>Véhicules</strong><small>Disponibles maintenant</small></span><b>{{ stats.vehiculesDisponibles }}<small> / {{ stats.vehiculesTotal }}</small></b></a>
          <div class="team-hint"><span class="status-dot"></span>Les disponibilités sont mises à jour automatiquement.</div>
        </aside>
      </div>
    } @else if (!error()) { <div class="loading">Chargement du tableau de bord…</div> }
  `,
})
export class DashboardPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  dashboard = signal<Dashboard | null>(null);
  pending = signal<Mission[]>([]);
  error = signal('');

  ngOnInit(): void {
    this.api.get<Dashboard>('/statistics/dashboard').subscribe({
      next: (value) => this.dashboard.set(value),
      error: (error: unknown) => this.error.set(errorMessage(error, 'Impossible de charger le tableau de bord.')),
    });
    if (this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR')) {
      this.api.get<PageResponse<Mission>>('/missions', {
        page: 0, size: 6, sort: 'priorite,desc', statut: 'CREEE',
      }).subscribe({
        next: (value) => this.pending.set(value.content),
        error: (error: unknown) => this.error.set(errorMessage(error, 'Impossible de charger les missions en attente.')),
      });
    }
  }
}
