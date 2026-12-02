import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { errorMessage } from './error-message';

@Component({
  selector: 'app-auth-page',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-layout">
      <section class="auth-brand">
        <a class="brand auth-logo" routerLink="/login"><span class="brand-mark">T</span><span><strong>Transit</strong><small>Gestion transport</small></span></a>
        <div class="auth-intro">
          <span class="eyebrow">PLATEFORME TRANSPORT</span>
          <h1>Chaque mission,<br /><em>en mouvement.</em></h1>
          <p>Pilotez vos courses, vos livraisons et vos équipes depuis un seul espace.</p>
        </div>
        <div class="auth-decoration"><span>↗</span><span>Suivez votre activité en temps réel</span></div>
      </section>
      <section class="auth-panel">
        <div class="auth-form-wrap">
          <span class="eyebrow">{{ registering ? 'NOUVEAU COMPTE' : 'BON RETOUR' }}</span>
          <h2>{{ registering ? 'Créer un compte' : 'Connexion' }}</h2>
          <p class="muted">{{ registering ? 'Créez votre accès utilisateur à la plateforme.' : 'Connectez-vous à votre espace de gestion.' }}</p>
          @if (registered) { <div class="notice success">Votre compte est créé. Vous pouvez maintenant vous connecter.</div> }
          @if (error) { <div class="notice danger" role="alert">{{ error }}</div> }
          <form (ngSubmit)="submit()">
            <label for="username">Nom d’utilisateur</label>
            <input id="username" name="username" autocomplete="username" required maxlength="50" [(ngModel)]="username" />
            <label for="password">Mot de passe</label>
            <input id="password" name="password" [autocomplete]="registering ? 'new-password' : 'current-password'" type="password" required minlength="6" [(ngModel)]="password" />
            @if (registering) {
              <label for="confirmPassword">Confirmer le mot de passe</label>
              <input id="confirmPassword" name="confirmPassword" autocomplete="new-password" type="password" required minlength="6" [(ngModel)]="confirmPassword" />
            }
            <button class="button primary full" type="submit" [disabled]="busy">
              {{ busy ? 'Veuillez patienter…' : registering ? 'Créer le compte' : 'Se connecter' }}
            </button>
          </form>
          <p class="auth-switch">
            {{ registering ? 'Vous avez déjà un compte ?' : 'Pas encore de compte ?' }}
            <a [routerLink]="registering ? '/login' : '/register'">{{ registering ? 'Se connecter' : 'Créer un compte' }}</a>
          </p>
        </div>
        <span class="auth-copyright">Transport &amp; livraison · {{ currentYear }}</span>
      </section>
    </main>
  `,
})
export class AuthPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  readonly currentYear = new Date().getFullYear();
  username = '';
  password = '';
  confirmPassword = '';
  error = '';
  busy = false;
  registered = false;

  get registering(): boolean {
    return this.route.snapshot.data['mode'] === 'register';
  }

  ngOnInit(): void {
    this.registered = history.state['registered'] === true;
    if (this.auth.token) {
      this.auth.currentUser().subscribe({
        next: (user) => {
          this.auth.user.set(user);
          void this.router.navigateByUrl('/dashboard');
        },
        error: (error: unknown) => {
          this.auth.clear();
          if (typeof error === 'object' && error !== null && 'status' in error && error.status !== 401) {
            this.error = errorMessage(error, 'La vérification de la connexion a échoué.');
          }
        },
      });
    }
  }

  submit(): void {
    this.error = '';
    if (this.registering) {
      if (this.password !== this.confirmPassword) {
        this.error = 'Les mots de passe ne correspondent pas.';
        return;
      }
      this.busy = true;
      this.api.post('/auth/register', {
        username: this.username,
        password: this.password,
        confirmPassword: this.confirmPassword,
      }).subscribe({
        next: () => {
          this.busy = false;
          void this.router.navigateByUrl('/login', { state: { registered: true } });
        },
        error: (error: unknown) => {
          this.busy = false;
          this.error = errorMessage(error, 'La création du compte a échoué.');
        },
      });
      return;
    }

    this.busy = true;
    this.auth.authenticate(this.username, this.password).subscribe({
      next: () => {
        this.busy = false;
        void this.router.navigateByUrl('/dashboard');
      },
      error: (error: unknown) => {
        this.busy = false;
        this.error = errorMessage(error, 'Identifiants incorrects ou compte indisponible.');
      },
    });
  }
}
