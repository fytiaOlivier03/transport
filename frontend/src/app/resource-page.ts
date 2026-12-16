import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ApiService, PageResponse, ResourceKind } from './api.service';
import { AuthService } from './auth.service';
import { errorMessage } from './error-message';

interface Field {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'datetime-local' | 'select';
  required?: boolean;
  options?: string[];
}

interface ResourceDefinition {
  title: string;
  singular: string;
  columns: { key: string; label: string }[];
  fields: Field[];
  statuses?: string[];
}

const DEFINITIONS: Record<ResourceKind, ResourceDefinition> = {
  clients: {
    title: 'Clients',
    singular: 'client',
    columns: [
      { key: 'nom', label: 'Nom' }, { key: 'prenom', label: 'Prénom' },
      { key: 'telephone', label: 'Téléphone' }, { key: 'email', label: 'E-mail' },
      { key: 'adresse', label: 'Adresse' },
    ],
    fields: [
      { key: 'nom', label: 'Nom', type: 'text', required: true },
      { key: 'prenom', label: 'Prénom', type: 'text' },
      { key: 'telephone', label: 'Téléphone', type: 'text', required: true },
      { key: 'email', label: 'E-mail', type: 'text' },
      { key: 'adresse', label: 'Adresse', type: 'text' },
    ],
  },
  chauffeurs: {
    title: 'Chauffeurs',
    singular: 'chauffeur',
    columns: [
      { key: 'nom', label: 'Nom' }, { key: 'prenom', label: 'Prénom' },
      { key: 'telephone', label: 'Téléphone' }, { key: 'numeroPermis', label: 'Permis' },
      { key: 'dateExpirationPermis', label: 'Expiration du permis' },
      { key: 'vehiculeImmatriculation', label: 'Véhicule' }, { key: 'statut', label: 'Statut' },
    ],
    statuses: ['DISPONIBLE', 'EN_COURSE', 'EN_LIVRAISON', 'EN_PAUSE', 'INDISPONIBLE', 'SUSPENDU'],
    fields: [
      { key: 'nom', label: 'Nom', type: 'text', required: true },
      { key: 'prenom', label: 'Prénom', type: 'text', required: true },
      { key: 'telephone', label: 'Téléphone', type: 'text', required: true },
      { key: 'numeroPermis', label: 'Numéro de permis', type: 'text', required: true },
      { key: 'dateExpirationPermis', label: 'Expiration du permis', type: 'date', required: true },
      { key: 'dateEmbauche', label: 'Date d’embauche', type: 'date' },
      { key: 'zone', label: 'Zone', type: 'text' },
      { key: 'latitude', label: 'Latitude', type: 'number' },
      { key: 'longitude', label: 'Longitude', type: 'number' },
      { key: 'statut', label: 'Statut', type: 'select', options: ['DISPONIBLE', 'EN_COURSE', 'EN_LIVRAISON', 'EN_PAUSE', 'INDISPONIBLE', 'SUSPENDU'] },
      { key: 'vehiculeId', label: 'ID du véhicule', type: 'number' },
    ],
  },
  vehicules: {
    title: 'Véhicules',
    singular: 'véhicule',
    columns: [
      { key: 'immatriculation', label: 'Immatriculation' }, { key: 'marque', label: 'Marque' },
      { key: 'modele', label: 'Modèle' }, { key: 'annee', label: 'Année' },
      { key: 'capacitePlaces', label: 'Places' }, { key: 'capaciteKg', label: 'Charge (kg)' },
      { key: 'kilometrage', label: 'Kilométrage' }, { key: 'statut', label: 'Statut' },
    ],
    statuses: ['DISPONIBLE', 'EN_COURSE', 'EN_LIVRAISON', 'MAINTENANCE', 'HORS_SERVICE'],
    fields: [
      { key: 'immatriculation', label: 'Immatriculation', type: 'text', required: true },
      { key: 'marque', label: 'Marque', type: 'text', required: true },
      { key: 'modele', label: 'Modèle', type: 'text', required: true },
      { key: 'annee', label: 'Année', type: 'number' },
      { key: 'capacitePlaces', label: 'Capacité en places', type: 'number', required: true },
      { key: 'capaciteKg', label: 'Capacité de charge (kg)', type: 'number', required: true },
      { key: 'kilometrage', label: 'Kilométrage', type: 'number' },
      { key: 'statut', label: 'Statut', type: 'select', options: ['DISPONIBLE', 'EN_COURSE', 'EN_LIVRAISON', 'MAINTENANCE', 'HORS_SERVICE'] },
    ],
  },
  missions: {
    title: 'Missions',
    singular: 'mission',
    columns: [
      { key: 'numero', label: 'Référence' }, { key: 'type', label: 'Type' },
      { key: 'clientNom', label: 'Client' }, { key: 'adresseDepart', label: 'Départ' },
      { key: 'adresseDestination', label: 'Destination' }, { key: 'datePrevue', label: 'Date prévue' },
      { key: 'priorite', label: 'Priorité' }, { key: 'statut', label: 'Statut' },
    ],
    statuses: ['CREEE', 'ASSIGNEE', 'PRISE_EN_CHARGE', 'EN_COURS', 'TERMINEE', 'ANNULEE', 'ECHEC', 'RETOURNEE'],
    fields: [
      { key: 'type', label: 'Type de mission', type: 'select', required: true, options: ['COURSE', 'LIVRAISON'] },
      { key: 'clientId', label: 'ID du client', type: 'number', required: true },
      { key: 'adresseDepart', label: 'Adresse de départ / enlèvement', type: 'text', required: true },
      { key: 'adresseDestination', label: 'Adresse de destination', type: 'text', required: true },
      { key: 'zone', label: 'Zone', type: 'text' },
      { key: 'distanceKm', label: 'Distance (km)', type: 'number', required: true },
      { key: 'poids', label: 'Poids (kg) — livraison', type: 'number' },
      { key: 'volume', label: 'Volume (m³) — livraison', type: 'number' },
      { key: 'nombrePassagers', label: 'Nombre de passagers — course', type: 'number' },
      { key: 'priorite', label: 'Priorité', type: 'select', options: ['NORMALE', 'URGENTE', 'TRES_URGENTE'] },
      { key: 'datePrevue', label: 'Date et heure prévues', type: 'datetime-local', required: true },
    ],
  },
};

@Component({
  selector: 'app-resource-page',
  imports: [DatePipe, RouterLink],
  template: `
    @if (definition; as meta) {
      <div class="page-heading">
        <div><span class="eyebrow">GESTION DES RESSOURCES</span><h1>{{ editing ? (id ? 'Modifier' : 'Nouveau') + ' ' + meta.singular : meta.title }}</h1><p>{{ editing ? 'Renseignez les informations puis enregistrez.' : 'Consultez et gérez les données de votre activité.' }}</p></div>
        @if (!editing && canEdit) { <a class="button primary" [routerLink]="['/', kind, 'new']">＋ Ajouter {{ meta.singular }}</a> }
      </div>
      @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
      @if (editing) {
        <section class="panel form-panel">
          <div class="panel-heading"><div><h2>{{ id ? 'Informations' : 'Nouvelle fiche' }}</h2><p>Les champs marqués d’un astérisque sont obligatoires.</p></div></div>
          <form (submit)="save($event)">
            <div class="form-grid">
              @for (field of meta.fields; track field.key) {
                <label class="field">
                  <span>{{ field.label }}{{ field.required ? ' *' : '' }}</span>
                  @if (field.type === 'select') {
                    <select [value]="draft[field.key] ?? ''" (change)="setField(field.key, $event)" [required]="field.required ?? false">
                      <option value="">Sélectionner…</option>
                      @for (option of field.options ?? []; track option) { <option [value]="option">{{ option }}</option> }
                    </select>
                  } @else {
                    <input [type]="field.type" [value]="draft[field.key] ?? ''" (input)="setField(field.key, $event)" [required]="field.required ?? false" [step]="field.type === 'number' ? 'any' : null" />
                  }
                </label>
              }
            </div>
            <div class="form-actions"><a class="button secondary" [routerLink]="['/', kind]">Annuler</a><button class="button primary" type="submit" [disabled]="busy">{{ busy ? 'Enregistrement…' : 'Enregistrer' }}</button></div>
          </form>
        </section>
      } @else {
        <section class="panel">
          <div class="list-toolbar">
            <label class="search-box"><span>⌕</span><input type="search" placeholder="Rechercher…" [value]="search" (input)="searchChanged($event)" (keyup.enter)="applySearch()" /><button type="button" (click)="applySearch()">Rechercher</button></label>
            @if (meta.statuses; as statuses) {
              <label class="filter-label"><span>Statut</span><select [value]="statusFilter" (change)="statusChanged($event)"><option value="">Tous</option>@for (status of statuses; track status) { <option [value]="status">{{ status.replace('_', ' ') }}</option> }</select></label>
            }
            @if (kind === 'missions') {
              <label class="filter-label"><span>Type</span><select [value]="typeFilter" (change)="typeChanged($event)"><option value="">Tous</option><option value="COURSE">Course</option><option value="LIVRAISON">Livraison</option></select></label>
            }
          </div>
          @if (loading) { <div class="loading">Chargement des données…</div> }
          @else if (rows.length) {
            <div class="table-wrap"><table><thead><tr>@for (column of meta.columns; track column.key) { <th>{{ column.label }}</th> }<th class="actions-col">Actions</th></tr></thead><tbody>
              @for (row of rows; track rowId(row)) {
                <tr>
                  @for (column of meta.columns; track column.key) {
                    <td>
                      @if (column.key === 'statut') { <span class="badge" [class.badge-green]="value(row, column.key) === 'DISPONIBLE' || value(row, column.key) === 'TERMINEE'" [class.badge-warn]="value(row, column.key) === 'CREEE' || value(row, column.key) === 'MAINTENANCE'">{{ value(row, column.key).replace('_', ' ') }}</span> }
                      @else if (column.key === 'datePrevue' || column.key === 'dateExpirationPermis') { {{ value(row, column.key) | date:'medium' }} }
                      @else { {{ value(row, column.key) }} }
                    </td>
                  }
                  <td class="row-actions">
                    @if (kind === 'missions') { <a class="text-link" [routerLink]="['/missions', rowId(row)]">Détails</a> }
                    @if (canEdit) { <a class="text-link" [routerLink]="['/', kind, rowId(row), 'edit']">Modifier</a><button class="link-button danger-text" type="button" (click)="remove(row)">Supprimer</button> }
                    @if (canChangeStatus) {
                      <select class="inline-status" aria-label="Changer le statut" [value]="value(row, 'statut')" (change)="changeStatus(row, $event)">
                        @for (status of meta.statuses ?? []; track status) { <option [value]="status">{{ status.replace('_', ' ') }}</option> }
                      </select>
                    }
                  </td>
                </tr>
              }
            </tbody></table></div>
          } @else if (!loading) { <div class="empty-state"><span class="empty-icon">⌕</span><strong>Aucun résultat</strong><span>Essayez une autre recherche ou ajoutez une nouvelle fiche.</span></div> }
          @if (page; as current) {
            <div class="pagination"><span>{{ current.totalElements }} résultat(s) · page {{ current.totalPages ? current.page + 1 : 0 }} sur {{ current.totalPages }}</span><div><button class="button secondary small" type="button" [disabled]="current.first || loading" (click)="changePage(current.page - 1)">← Précédent</button><button class="button secondary small" type="button" [disabled]="current.last || loading" (click)="changePage(current.page + 1)">Suivant →</button></div></div>
          }
        </section>
      }
    }
  `,
})
export class ResourcePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  kind: ResourceKind = 'clients';
  definition: ResourceDefinition | null = null;
  rows: Record<string, unknown>[] = [];
  page: PageResponse<unknown> | null = null;
  draft: Record<string, string> = {};
  id: string | null = null;
  search = '';
  statusFilter = '';
  typeFilter = '';
  error = '';
  loading = false;
  busy = false;
  currentPage = 0;

  get editing(): boolean { return this.route.snapshot.url.some((segment) => segment.path === 'new' || segment.path === 'edit'); }

  get canEdit(): boolean {
    return this.kind === 'clients'
      ? this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR')
      : this.kind === 'missions'
        ? this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR')
        : this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER');
  }

  get canChangeStatus(): boolean {
    return (this.kind === 'chauffeurs' || this.kind === 'vehicules')
      && this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR');
  }

  ngOnInit(): void {
    combineLatest([this.route.data, this.route.paramMap]).subscribe(([data, params]) => {
      const requested = String(data['resource'] ?? params.get('resource') ?? 'missions');
      if (!Object.hasOwn(DEFINITIONS, requested)) {
        void this.router.navigateByUrl('/dashboard');
        return;
      }
      this.kind = requested as ResourceKind;
      this.definition = DEFINITIONS[this.kind];
      this.id = params.get('id');
      this.rows = [];
      this.page = null;
      this.error = '';
      if (this.editing && !this.canEdit) {
        void this.router.navigateByUrl('/dashboard');
        return;
      }
      if (this.editing) {
        this.draft = this.defaultDraft();
        if (this.id) {
          this.loading = true;
          this.api.get<Record<string, unknown>>(`/${this.kind}/${this.id}`).subscribe({
            next: (item) => {
              this.draft = this.fromRecord(item);
              this.loading = false;
            },
            error: (error: unknown) => {
              this.error = errorMessage(error, 'Impossible de charger cette fiche.');
              this.loading = false;
            },
          });
        }
      } else {
        this.loadRows();
      }
    });
  }

  rowId(row: Record<string, unknown>): number {
    return Number(row['id']);
  }

  value(row: Record<string, unknown>, key: string): string {
    const value = row[key];
    return value === null || value === undefined || value === '' ? '—' : String(value);
  }

  setField(key: string, event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
      this.draft[key] = target.value;
    }
  }

  searchChanged(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) this.search = target.value;
  }

  statusChanged(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.statusFilter = target.value;
      this.currentPage = 0;
      this.loadRows();
    }
  }

  typeChanged(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.typeFilter = target.value;
      this.currentPage = 0;
      this.loadRows();
    }
  }

  applySearch(): void {
    this.currentPage = 0;
    this.loadRows();
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.loadRows();
  }

  save(event: Event): void {
    event.preventDefault();
    this.error = '';
    this.busy = true;
    const body = this.toPayload();
    const request = this.id
      ? this.api.put(`/${this.kind}/${this.id}`, body)
      : this.api.post(`/${this.kind}`, body);
    request.subscribe({
      next: () => {
        this.busy = false;
        this.changeDetector.markForCheck();
        void this.router.navigateByUrl(`/${this.kind}`);
      },
      error: (error: unknown) => {
        this.busy = false;
        this.error = errorMessage(error, `Impossible d’enregistrer ce ${this.definition?.singular ?? 'élément'}.`);
        this.changeDetector.markForCheck();
      },
    });
  }

  remove(row: Record<string, unknown>): void {
    const id = this.rowId(row);
    if (!window.confirm(`Supprimer cet élément #${id} ?`)) return;
    this.api.delete(`/${this.kind}/${id}`).subscribe({
      next: () => this.loadRows(),
      error: (error: unknown) => this.error = errorMessage(error, 'La suppression a échoué.'),
    });
  }

  changeStatus(row: Record<string, unknown>, event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const status = event.target.value;
    const id = this.rowId(row);
    this.api.patch(`/${this.kind}/${id}/status`, { statut: status }).subscribe({
      next: () => this.loadRows(),
      error: (error: unknown) => {
        if (event.target instanceof HTMLSelectElement) {
          event.target.value = this.value(row, 'statut');
        }
        this.error = errorMessage(error, 'Impossible de modifier le statut.');
      },
    });
  }

  private loadRows(): void {
    this.loading = true;
    this.error = '';
    const filters: Record<string, string | number> = { page: this.currentPage, size: 10, sort: 'id,desc' };
    if (this.search.trim()) filters['q'] = this.search.trim();
    if (this.statusFilter) filters['statut'] = this.statusFilter;
    if (this.typeFilter) filters['type'] = this.typeFilter;
    this.api.get<PageResponse<Record<string, unknown>>>(`/${this.kind}`, filters).subscribe({
      next: (result) => {
        this.page = result;
        this.rows = result.content;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = errorMessage(error, `Impossible de charger les ${this.definition?.title.toLowerCase() ?? 'données'}.`);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private defaultDraft(): Record<string, string> {
    const draft: Record<string, string> = {};
    for (const field of this.definition?.fields ?? []) {
      if (field.key === 'priorite') draft[field.key] = 'NORMALE';
      else if (field.key === 'statut') draft[field.key] = 'DISPONIBLE';
      else draft[field.key] = '';
    }
    return draft;
  }

  private fromRecord(record: Record<string, unknown>): Record<string, string> {
    const draft = this.defaultDraft();
    for (const field of this.definition?.fields ?? []) {
      const value = record[field.key];
      if (value !== null && value !== undefined) {
        draft[field.key] = field.type === 'datetime-local' ? String(value).slice(0, 16) : String(value);
      }
    }
    return draft;
  }

  private toPayload(): Record<string, string | number | null> {
    const body: Record<string, string | number | null> = {};
    for (const field of this.definition?.fields ?? []) {
      const value = this.draft[field.key] ?? '';
      body[field.key] = value === ''
        ? null
        : field.type === 'number'
          ? Number(value)
          : value;
    }
    return body;
  }
}
