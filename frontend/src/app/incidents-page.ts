import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, Incident, PageResponse } from './api.service';
import { errorMessage } from './error-message';

@Component({
  selector: 'app-incidents-page',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="page-heading"><div><span class="eyebrow">SUIVI OPÉRATIONNEL</span><h1>Incidents</h1><p>Consultez les incidents et consignez leur résolution.</p></div></div>
    @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
    <section class="panel">
      <div class="list-toolbar"><label class="filter-label"><span>État</span><select [value]="filter" (change)="setFilter($event)"><option value="">Tous les incidents</option><option value="false">À traiter</option><option value="true">Résolus</option></select></label></div>
      @if (loading) { <div class="loading">Chargement des incidents…</div> }
      @else if (incidents.length) {
        <div class="table-wrap"><table><thead><tr><th>Incident</th><th>Mission</th><th>Chauffeur</th><th>Date</th><th>Description</th><th>État</th><th>Résolution</th></tr></thead><tbody>
          @for (incident of incidents; track incident.id) {
            <tr><td><strong>{{ incident.type.replace('_', ' ') }}</strong></td><td><a class="text-link" [routerLink]="['/missions', incident.missionId]">{{ incident.missionNumero }}</a></td><td>{{ incident.chauffeurNom || '—' }}</td><td>{{ incident.dateIncident | date:'short' }}</td><td>{{ incident.description }}</td><td><span class="badge" [class.badge-green]="incident.resolu" [class.badge-warn]="!incident.resolu">{{ incident.resolu ? 'Résolu' : 'À traiter' }}</span></td><td>
              @if (incident.resolu) { {{ incident.resolution }} }
              @else { <div class="resolve-cell"><input type="text" [value]="resolutions[incident.id] ?? ''" (input)="updateResolution(incident.id, $event)" placeholder="Action effectuée…" /><button class="button primary small" type="button" [disabled]="!resolutions[incident.id]?.trim()" (click)="resolve(incident)">Résoudre</button></div> }
            </td></tr>
          }
        </tbody></table></div>
      } @else if (!loading) { <div class="empty-state">Aucun incident pour ce filtre.</div> }
      @if (page; as current) { <div class="pagination"><span>{{ current.totalElements }} incident(s)</span><div><button class="button secondary small" [disabled]="current.first" (click)="load(current.page - 1)">← Précédent</button><button class="button secondary small" [disabled]="current.last" (click)="load(current.page + 1)">Suivant →</button></div></div> }
    </section>
  `,
})
export class IncidentsPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  incidents: Incident[] = [];
  page: PageResponse<Incident> | null = null;
  resolutions: Record<number, string> = {};
  filter = '';
  error = '';
  loading = false;

  ngOnInit(): void { this.load(0); }

  setFilter(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.filter = event.target.value;
      this.load(0);
    }
  }

  updateResolution(id: number, event: Event): void {
    if (event.target instanceof HTMLInputElement) this.resolutions[id] = event.target.value;
  }

  resolve(incident: Incident): void {
    this.api.put(`/incidents/${incident.id}/resolve`, { resolution: this.resolutions[incident.id] }).subscribe({
      next: () => this.load(this.page?.page ?? 0),
      error: (error: unknown) => {
        this.error = errorMessage(error, 'Impossible de résoudre cet incident.');
        this.changeDetector.markForCheck();
      },
    });
  }

  load(page: number): void {
    this.loading = true;
    this.error = '';
    const filters: Record<string, string | number> = { page, size: 10, sort: 'id,desc' };
    if (this.filter) filters['resolu'] = this.filter;
    this.api.get<PageResponse<Incident>>('/incidents', filters).subscribe({
      next: (result) => {
        this.page = result;
        this.incidents = result.content;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = errorMessage(error, 'Impossible de charger les incidents.');
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
