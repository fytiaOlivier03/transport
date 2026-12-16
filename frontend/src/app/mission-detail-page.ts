import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, Candidate, Incident, Mission } from './api.service';
import { AuthService } from './auth.service';
import { errorMessage } from './error-message';

interface Tracking {
  statut: string;
  chauffeur: string | null;
  vehicule: string | null;
  dateCreation: string;
  dateAssignation: string | null;
  dateDebut: string | null;
  dateFin: string | null;
}

@Component({
  selector: 'app-mission-detail-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <div class="page-heading">
      <div><a routerLink="/missions" class="back-link">← Retour aux missions</a><span class="eyebrow">SUIVI DE MISSION</span><h1>{{ mission?.numero ?? 'Détail de la mission' }}</h1><p>Informations, progression et affectation de cette mission.</p></div>
      @if (mission) { <span class="badge large-badge" [class.badge-green]="mission.statut === 'TERMINEE'" [class.badge-warn]="mission.statut === 'CREEE'">{{ mission.statut.replace('_', ' ') }}</span> }
    </div>
    @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
    @if (mission; as item) {
      <div class="detail-grid">
        <section class="panel detail-main">
          <div class="panel-heading"><div><h2>Détails du trajet</h2><p>{{ item.type }} · {{ item.priorite.replace('_', ' ') }}</p></div></div>
          <div class="route-line"><div class="route-point"><span class="route-pin start"></span><div><small>DÉPART / ENLÈVEMENT</small><strong>{{ item.adresseDepart }}</strong></div></div><div class="route-point"><span class="route-pin end"></span><div><small>DESTINATION</small><strong>{{ item.adresseDestination }}</strong></div></div></div>
          <div class="detail-fields">
            <div><small>Client</small><strong>{{ item.clientNom }}</strong></div><div><small>Distance</small><strong>{{ item.distanceKm }} km</strong></div>
            <div><small>Date prévue</small><strong>{{ item.datePrevue | date:'medium' }}</strong></div><div><small>Zone</small><strong>{{ item.zone || '—' }}</strong></div>
            <div><small>Chauffeur</small><strong>{{ item.chauffeurNom || 'Non attribué' }}</strong></div><div><small>Véhicule</small><strong>{{ item.vehiculeImmatriculation || '—' }}</strong></div>
            <div><small>Prix estimé</small><strong>{{ item.prix | number:'1.0-0' }} Ar</strong></div><div><small>Créée le</small><strong>{{ item.dateCreation | date:'medium' }}</strong></div>
            @if (item.poids) { <div><small>Poids</small><strong>{{ item.poids }} kg</strong></div> }
            @if (item.volume) { <div><small>Volume</small><strong>{{ item.volume }} m³</strong></div> }
            @if (item.nombrePassagers) { <div><small>Passagers</small><strong>{{ item.nombrePassagers }}</strong></div> }
          </div>
          @if (item.preuve) { <div class="proof-box"><strong>Preuve de livraison</strong><span>Réceptionnaire : {{ item.preuve.nomReceptionnaire }} · Code : {{ item.preuve.codeConfirmation }}</span></div> }
        </section>
        <aside class="panel action-panel">
          <div class="panel-heading"><div><h2>Gestion du statut</h2><p>Statut actuel : {{ item.statut.replace('_', ' ') }}</p></div></div>
          @if (item.statut === 'CREEE' && canOperate) {
            <button class="button primary full" type="button" [disabled]="busy" (click)="assignAutomatically()">Attribuer automatiquement</button>
            @if (candidates.length) {
              <label class="field"><span>Attribuer à un chauffeur</span><select [value]="selectedDriver" (change)="selectDriver($event)"><option value="">Sélectionner un chauffeur</option>@for (candidate of candidates; track candidate.chauffeurId) { <option [value]="candidate.chauffeurId">{{ candidate.chauffeur }} · {{ candidate.vehicule }} ({{ candidate.score | number:'1.0-2' }})</option> }</select></label>
              <button class="button secondary full" type="button" [disabled]="busy || !selectedDriver" (click)="assignManually()">Attribuer le chauffeur choisi</button>
            }
            @if (canManage) { <button class="button text-danger full" type="button" (click)="removeMission()">Supprimer la mission</button> }
          }
            @if (item.statut === 'ASSIGNEE' && canOperate) { <button class="button primary full" type="button" [disabled]="busy" (click)="transition('pickup')">Confirmer la prise en charge</button> }
            @if (item.statut === 'PRISE_EN_CHARGE' && canOperate) { <button class="button primary full" type="button" [disabled]="busy" (click)="transition('start')">Démarrer la mission</button> }
            @if ((item.statut === 'PRISE_EN_CHARGE' || item.statut === 'EN_COURS') && canOperate) {
            @if (item.type === 'LIVRAISON' && item.statut === 'EN_COURS') {
              <label class="field"><span>Nom du réceptionnaire</span><input [value]="receiver" (input)="setReceiver($event)" /></label>
              <label class="field"><span>Code de confirmation</span><input [value]="confirmation" (input)="setConfirmation($event)" /></label>
              <button class="button primary full" type="button" [disabled]="busy || !receiver || !confirmation" (click)="complete()">Confirmer la livraison</button>
            } @else if (item.statut === 'EN_COURS') {
              <button class="button primary full" type="button" [disabled]="busy" (click)="complete()">Terminer la mission</button>
            }
            <label class="field"><span>Type d’incident</span><select [value]="incidentType" (change)="setIncidentType($event)">@for (type of incidentTypes; track type) { <option [value]="type">{{ type.replace('_', ' ') }}</option> }</select></label>
            <label class="field"><span>Description</span><textarea rows="2" [value]="incidentDescription" (input)="setIncidentDescription($event)"></textarea></label>
            <button class="button secondary full" type="button" [disabled]="busy || !incidentDescription.trim()" (click)="reportIncident()">Signaler un incident</button>
            @if (item.statut === 'PRISE_EN_CHARGE' || item.statut === 'EN_COURS') { <button class="button text-danger full" type="button" [disabled]="busy || !incidentDescription.trim()" (click)="declareFailure()">Déclarer un échec</button> }
          }
          @if (item.statut === 'ECHEC' && canOperate) { <button class="button primary full" type="button" [disabled]="busy" (click)="transition('return')">Retourner la mission</button> }
          @if ((item.statut === 'ASSIGNEE' || item.statut === 'CREEE') && canOperate) { <button class="button text-danger full" type="button" [disabled]="busy" (click)="transition('cancel')">Annuler la mission</button> }
          @if (tracking) {
            <div class="tracking">
              <h3>Historique</h3>
              <p><span>Création</span><b>{{ tracking.dateCreation | date:'short' }}</b></p>
              <p><span>Attribution</span><b>{{ tracking.dateAssignation ? (tracking.dateAssignation | date:'short') : '—' }}</b></p>
              <p><span>Début</span><b>{{ tracking.dateDebut ? (tracking.dateDebut | date:'short') : '—' }}</b></p>
              <p><span>Fin</span><b>{{ tracking.dateFin ? (tracking.dateFin | date:'short') : '—' }}</b></p>
            </div>
          }
        </aside>
      </div>
      <section class="panel incidents-panel">
        <div class="panel-heading"><div><h2>Incidents</h2><p>Événements associés à cette mission</p></div></div>
        @if (incidents.length) { <div class="incident-list">@for (incident of incidents; track incident.id) { <div class="incident-row"><span class="incident-flag">⚑</span><div><strong>{{ incident.type.replace('_', ' ') }}</strong><small>{{ incident.dateIncident | date:'medium' }} · {{ incident.description }}</small></div><span class="badge" [class.badge-green]="incident.resolu">{{ incident.resolu ? 'Résolu' : 'À traiter' }}</span></div> }</div> }
        @else { <div class="empty-state compact">Aucun incident signalé.</div> }
      </section>
    } @else if (!error) { <div class="loading">Chargement de la mission…</div> }
  `,
})
export class MissionDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  readonly incidentTypes = ['CLIENT_ABSENT', 'ADRESSE_INCORRECTE', 'COLIS_ENDOMMAGE', 'VEHICULE_EN_PANNE', 'REFUS_CLIENT', 'AUTRE'];
  mission: Mission | null = null;
  tracking: Tracking | null = null;
  incidents: Incident[] = [];
  candidates: Candidate[] = [];
  selectedDriver = '';
  incidentType = 'AUTRE';
  incidentDescription = '';
  receiver = '';
  confirmation = '';
  busy = false;
  error = '';
  private id = '';

  get canManage(): boolean { return this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER'); }
  get canOperate(): boolean { return this.auth.hasRole('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_OPERATOR'); }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.refresh();
  }

  selectDriver(event: Event): void {
    if (event.target instanceof HTMLSelectElement) this.selectedDriver = event.target.value;
  }

  setIncidentType(event: Event): void {
    if (event.target instanceof HTMLSelectElement) this.incidentType = event.target.value;
  }

  setIncidentDescription(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) this.incidentDescription = event.target.value;
  }

  setReceiver(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.receiver = event.target.value;
  }

  setConfirmation(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.confirmation = event.target.value;
  }

  assignAutomatically(): void {
    this.runAction('assign', {});
  }

  assignManually(): void {
    this.runAction('assign', { chauffeurId: Number(this.selectedDriver) });
  }

  transition(action: 'pickup' | 'start' | 'cancel' | 'return'): void {
    this.runAction(action, {});
  }

  complete(): void {
    this.runAction('complete', this.mission?.type === 'LIVRAISON'
      ? { nomReceptionnaire: this.receiver, codeConfirmation: this.confirmation }
      : {});
  }

  reportIncident(): void {
    this.api.post(`/missions/${this.id}/incidents`, { type: this.incidentType, description: this.incidentDescription }).subscribe({
      next: () => {
        this.incidentDescription = '';
        this.refresh();
      },
      error: (error: unknown) => this.error = errorMessage(error, 'Impossible de signaler l’incident.'),
    });
  }

  declareFailure(): void {
    this.runAction('fail', { type: this.incidentType, description: this.incidentDescription });
  }

  removeMission(): void {
    if (!window.confirm('Supprimer définitivement cette mission ?')) return;
    this.api.delete(`/missions/${this.id}`).subscribe({
      next: () => void this.router.navigateByUrl('/missions'),
      error: (error: unknown) => this.error = errorMessage(error, 'La suppression a échoué.'),
    });
  }

  private runAction(action: string, body: object): void {
    this.busy = true;
    this.error = '';
    this.api.post(`/missions/${this.id}/${action}`, body).subscribe({
      next: () => {
        this.busy = false;
        this.incidentDescription = '';
        this.refresh();
      },
      error: (error: unknown) => {
        this.busy = false;
        this.error = errorMessage(error, 'Cette action n’a pas pu être effectuée.');
      },
    });
  }

  private refresh(): void {
    this.api.get<Mission>(`/missions/${this.id}`).subscribe({
      next: (mission) => {
        this.mission = mission;
        if (mission.statut === 'CREEE') {
          this.api.get<Candidate[]>(`/missions/${this.id}/candidates`).subscribe({
            next: (candidates) => this.candidates = candidates,
            error: (error: unknown) => this.error = errorMessage(error, 'Impossible de charger les chauffeurs éligibles.'),
          });
        }
      },
      error: (error: unknown) => this.error = errorMessage(error, 'Impossible de charger la mission.'),
    });
    this.api.get<Tracking>(`/missions/${this.id}/tracking`).subscribe({
      next: (tracking) => this.tracking = tracking,
      error: (error: unknown) => this.error = errorMessage(error, 'Impossible de charger le suivi.'),
    });
    if (this.canOperate) {
      this.api.get<Incident[]>(`/missions/${this.id}/incidents`).subscribe({
        next: (incidents) => this.incidents = incidents,
        error: (error: unknown) => this.error = errorMessage(error, 'Impossible de charger les incidents.'),
      });
    }
  }
}
