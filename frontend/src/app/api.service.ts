import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface AuthResponse {
  username: string;
  roles: string[];
}

export interface Mission {
  id: number;
  numero: string;
  type: string;
  clientId: number;
  clientNom: string;
  adresseDepart: string;
  adresseDestination: string;
  zone: string;
  distanceKm: number;
  poids: number | null;
  volume: number | null;
  nombrePassagers: number | null;
  priorite: string;
  datePrevue: string;
  prix: number;
  commission: number;
  statut: string;
  chauffeurId: number | null;
  chauffeurNom: string | null;
  vehiculeId: number | null;
  vehiculeImmatriculation: string | null;
  dateCreation: string;
  dateAssignation: string | null;
  dateDebut: string | null;
  dateFin: string | null;
  preuve: { nomReceptionnaire: string; codeConfirmation: string } | null;
}

export interface Driver {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  numeroPermis: string;
  dateExpirationPermis: string;
  permisValide: boolean;
  dateEmbauche: string | null;
  zone: string | null;
  latitude: number | null;
  longitude: number | null;
  statut: string;
  vehiculeId: number | null;
  vehiculeImmatriculation: string | null;
}

export interface Vehicle {
  id: number;
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number | null;
  capacitePlaces: number;
  capaciteKg: number;
  kilometrage: number;
  statut: string;
}

export interface Client {
  id: number;
  nom: string;
  prenom: string | null;
  telephone: string;
  email: string | null;
  adresse: string | null;
}

export interface Incident {
  id: number;
  type: string;
  dateIncident: string;
  description: string;
  missionId: number;
  missionNumero: string;
  chauffeurId: number | null;
  chauffeurNom: string | null;
  resolution: string | null;
  resolu: boolean;
}

export interface Candidate {
  chauffeurId: number;
  chauffeur: string;
  vehicule: string;
  score: number;
  distanceKm: number;
  zone: string;
  missionsDuJour: number;
}

export interface Dashboard {
  chauffeursDisponibles: number;
  chauffeursTotal: number;
  vehiculesDisponibles: number;
  vehiculesTotal: number;
  missionsEnAttente: number;
  missionsEnCours: number;
  missionsTermineesAujourdhui: number;
  chiffreAffairesAujourdhui: number;
}

export interface Parametre {
  cle: string;
  valeur: string;
  description: string;
}

export type ResourceKind = 'clients' | 'chauffeurs' | 'vehicules' | 'missions';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  get<T>(path: string, filters?: Record<string, string | number | boolean | null | undefined>): Observable<T> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters ?? {})) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<T>(`${this.base}${path}`, { params });
  }

  post<T>(path: string, body?: object): Observable<T> {
    return this.http.post<T>(`${this.base}${path}`, body ?? {});
  }

  put<T>(path: string, body: object): Observable<T> {
    return this.http.put<T>(`${this.base}${path}`, body);
  }

  patch<T>(path: string, body: object): Observable<T> {
    return this.http.patch<T>(`${this.base}${path}`, body);
  }

  delete(path: string): Observable<void> {
    return this.http.delete<void>(`${this.base}${path}`);
  }
}
