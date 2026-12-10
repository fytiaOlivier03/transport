import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ApiService, Parametre } from './api.service';
import { errorMessage } from './error-message';

@Component({
  selector: 'app-settings-page',
  template: `
    <div class="page-heading"><div><span class="eyebrow">CONFIGURATION</span><h1>Paramètres</h1><p>Ajustez les paramètres de tarification et d’attribution.</p></div></div>
    @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
    @if (success) { <div class="notice success" role="status">{{ success }}</div> }
    <section class="panel settings-panel">
      @if (loading) { <div class="loading">Chargement des paramètres…</div> }
      @else if (settings.length) {
        @for (setting of settings; track setting.cle) {
          <form class="setting-row" (submit)="save(setting, $event)">
            <div class="setting-copy"><strong>{{ setting.cle }}</strong><span>{{ setting.description }}</span></div>
            <input aria-label="Valeur" type="text" [value]="values[setting.cle] ?? setting.valeur" (input)="update(setting.cle, $event)" />
            <button class="button secondary small" type="submit" [disabled]="saving === setting.cle">{{ saving === setting.cle ? 'Enregistrement…' : 'Enregistrer' }}</button>
          </form>
        }
      } @else if (!loading) { <div class="empty-state">Aucun paramètre à afficher.</div> }
    </section>
  `,
})
export class SettingsPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  settings: Parametre[] = [];
  values: Record<string, string> = {};
  loading = true;
  saving = '';
  error = '';
  success = '';

  ngOnInit(): void {
    this.api.get<Parametre[]>('/parametres').subscribe({
      next: (settings) => {
        this.settings = settings;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = errorMessage(error, 'Impossible de charger les paramètres.');
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  update(key: string, event: Event): void {
    if (event.target instanceof HTMLInputElement) this.values[key] = event.target.value;
  }

  save(setting: Parametre, event: Event): void {
    event.preventDefault();
    this.saving = setting.cle;
    this.error = '';
    this.success = '';
    this.api.put<Parametre>(`/parametres/${encodeURIComponent(setting.cle)}`, { valeur: this.values[setting.cle] ?? setting.valeur }).subscribe({
      next: (updated) => {
        this.settings = this.settings.map((item) => item.cle === updated.cle ? updated : item);
        this.values[updated.cle] = updated.valeur;
        this.saving = '';
        this.success = `Le paramètre ${updated.cle} a été mis à jour.`;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.saving = '';
        this.error = errorMessage(error, 'Impossible de modifier ce paramètre.');
        this.changeDetector.markForCheck();
      },
    });
  }
}
