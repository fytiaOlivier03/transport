import { DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ApiService } from './api.service';
import { errorMessage } from './error-message';

interface RevenueStats {
  from: string;
  to: string;
  chiffreAffaires: number;
  commissionTotale: number;
  revenuNetChauffeurs: number;
  revenuMoyenParMission: number;
  revenuParChauffeur: Record<string, number>;
  revenuParVehicule: Record<string, number>;
  revenuQuotidien: Record<string, number>;
  revenuMensuel: Record<string, number>;
}

interface ActivityStats {
  nombreMissions: number;
  nombreCourses: number;
  nombreLivraisons: number;
  terminees: number;
  annulees: number;
  echecs: number;
  distanceTotaleKm: number;
  tauxReussite: number;
  tauxEchec: number;
  tauxAnnulation: number;
  delaiMoyenMinutes: number | null;
  chauffeurLePlusActif: string | null;
  missionsChauffeurLePlusActif: number;
  vehiculeLePlusUtilise: string | null;
  missionsVehiculeLePlusUtilise: number;
  missionsParChauffeur: Record<string, number>;
}

@Component({
  selector: 'app-statistics-page',
  imports: [DecimalPipe],
  template: `
    <div class="page-heading"><div><span class="eyebrow">ANALYSE DE L’ACTIVITÉ</span><h1>Statistiques</h1><p>Suivez les revenus et les performances de vos missions.</p></div></div>
    @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
    <section class="panel filter-panel">
      <div class="panel-heading"><div><h2>Période d’analyse</h2><p>Filtrez les indicateurs par dates et type de mission.</p></div></div>
      <div class="filter-row">
        <label class="field"><span>Du</span><input type="date" [value]="from" (input)="setDate('from', $event)" /></label>
        <label class="field"><span>Au</span><input type="date" [value]="to" (input)="setDate('to', $event)" /></label>
        <label class="field"><span>Type</span><select [value]="type" (change)="setType($event)"><option value="">Tous</option><option value="COURSE">Course</option><option value="LIVRAISON">Livraison</option></select></label>
        <label class="field"><span>Zone</span><input type="text" [value]="zone" (input)="setZone($event)" /></label>
        <button class="button primary" type="button" (click)="load()">Appliquer</button>
      </div>
    </section>
    @if (loading) { <div class="loading">Calcul des statistiques…</div> }
    @if (revenue && activity) {
      <div class="metric-grid stats-grid">
        <article class="metric-card"><div class="metric-top"><span>Chiffre d’affaires</span><span class="metric-icon violet">Ar</span></div><strong>{{ revenue.chiffreAffaires | number:'1.0-0' }}</strong><small>Sur la période</small></article>
        <article class="metric-card"><div class="metric-top"><span>Revenu net chauffeurs</span><span class="metric-icon green">↗</span></div><strong>{{ revenue.revenuNetChauffeurs | number:'1.0-0' }}</strong><small>Après commission</small></article>
        <article class="metric-card"><div class="metric-top"><span>Missions réalisées</span><span class="metric-icon blue">✓</span></div><strong>{{ activity.terminees }}</strong><small>Sur {{ activity.nombreMissions }} missions</small></article>
        <article class="metric-card"><div class="metric-top"><span>Taux de réussite</span><span class="metric-icon amber">%</span></div><strong>{{ activity.tauxReussite | number:'1.0-1' }}%</strong><small>Distance : {{ activity.distanceTotaleKm | number:'1.0-1' }} km</small></article>
      </div>
      <div class="stats-content">
        <section class="panel">
          <div class="panel-heading"><div><h2>Activité</h2><p>Répartition des missions sur la période</p></div></div>
          <div class="stats-breakdown">
            <div><span class="stat-dot green-dot"></span><span>Terminées</span><strong>{{ activity.terminees }}</strong></div>
            <div><span class="stat-dot amber-dot"></span><span>Annulées</span><strong>{{ activity.annulees }}</strong></div>
            <div><span class="stat-dot red-dot"></span><span>Échecs</span><strong>{{ activity.echecs }}</strong></div>
            <div><span class="stat-dot blue-dot"></span><span>Courses</span><strong>{{ activity.nombreCourses }}</strong></div>
            <div><span class="stat-dot violet-dot"></span><span>Livraisons</span><strong>{{ activity.nombreLivraisons }}</strong></div>
          </div>
          <div class="stats-highlights"><div><small>Chauffeur le plus actif</small><strong>{{ activity.chauffeurLePlusActif || '—' }}</strong></div><div><small>Véhicule le plus utilisé</small><strong>{{ activity.vehiculeLePlusUtilise || '—' }}</strong></div><div><small>Délai moyen</small><strong>{{ activity.delaiMoyenMinutes === null ? '—' : (activity.delaiMoyenMinutes | number:'1.0-0') + ' min' }}</strong></div></div>
        </section>
        <section class="panel">
          <div class="panel-heading"><div><h2>Revenus par chauffeur</h2><p>Revenu net après commission</p></div></div>
          @if (drivers.length) { <div class="data-list">@for (entry of drivers; track entry[0]) { <div><span>{{ entry[0] }}</span><strong>{{ entry[1] | number:'1.0-0' }} Ar</strong></div> }</div> } @else { <div class="empty-state compact">Aucun revenu sur la période.</div> }
        </section>
        <section class="panel">
          <div class="panel-heading"><div><h2>Revenus par véhicule</h2><p>Chiffre d’affaires généré</p></div></div>
          @if (vehicles.length) { <div class="data-list">@for (entry of vehicles; track entry[0]) { <div><span>{{ entry[0] }}</span><strong>{{ entry[1] | number:'1.0-0' }} Ar</strong></div> }</div> } @else { <div class="empty-state compact">Aucun revenu sur la période.</div> }
        </section>
      </div>
    }
  `,
})
export class StatisticsPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  from = this.defaultFrom();
  to = new Date().toISOString().slice(0, 10);
  type = '';
  zone = '';
  revenue: RevenueStats | null = null;
  activity: ActivityStats | null = null;
  error = '';
  loading = false;

  get drivers(): [string, number][] { return Object.entries(this.revenue?.revenuParChauffeur ?? {}); }
  get vehicles(): [string, number][] { return Object.entries(this.revenue?.revenuParVehicule ?? {}); }

  ngOnInit(): void { this.load(); }

  setDate(key: 'from' | 'to', event: Event): void {
    if (event.target instanceof HTMLInputElement) this[key] = event.target.value;
  }

  setType(event: Event): void {
    if (event.target instanceof HTMLSelectElement) this.type = event.target.value;
  }

  setZone(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.zone = event.target.value;
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const filters: Record<string, string> = { from: this.from, to: this.to };
    if (this.type) filters['type'] = this.type;
    if (this.zone.trim()) filters['zone'] = this.zone.trim();
    this.api.get<RevenueStats>('/statistics/revenue', filters).subscribe({
      next: (value) => {
        this.revenue = value;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = errorMessage(error, 'Impossible de charger les revenus.');
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
    this.api.get<ActivityStats>('/statistics/activity', filters).subscribe({
      next: (value) => {
        this.activity = value;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = errorMessage(error, 'Impossible de charger l’activité.');
        this.changeDetector.markForCheck();
      },
    });
  }

  private defaultFrom(): string {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().slice(0, 10);
  }
}
