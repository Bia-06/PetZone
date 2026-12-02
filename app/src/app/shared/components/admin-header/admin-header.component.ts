import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth';

/** Cabeçalho do painel do admin: logo, selo "Balcão" e "Sair" (mesmo visual do cliente) */
@Component({
  selector: 'app-admin-header',
  imports: [IonIcon, RouterLink],
  template: `
    <header class="bar">
      <div class="bar__inner">
        <a class="brand" routerLink="/admin/schedule" aria-label="PetZone, ir para a agenda">
          <img class="brand__logo" src="/img/petzone-logo.png" alt="PetZone" width="180" height="38" />
          <span class="bar__tag">Balcão</span>
        </a>
        <button type="button" class="btn btn--ghost" (click)="logout()">
          <ion-icon name="log-out-outline" aria-hidden="true"></ion-icon>Sair
        </button>
      </div>
    </header>
  `,
  styles: `
    :host { display: block; }
    .bar { padding-top: env(safe-area-inset-top, 0px); background: var(--color-bone); }
    .bar__inner {
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      max-width: 1200px; margin: 0 auto; padding: 16px 24px 0; box-sizing: border-box; min-height: 56px;
    }
    .brand { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
    .bar__tag {
      padding: 4px 10px; color: var(--color-brand-ink); border: 1px solid var(--color-brand); border-radius: 9999px;
      font: 600 12px/1 var(--font-ui); letter-spacing: .015em;
    }
  `,
})
export class AdminHeaderComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  async logout() {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
