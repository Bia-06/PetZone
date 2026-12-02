import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth';

/** Cabeçalho das telas do cliente: logo à esquerda; "Meu perfil" e "Sair" à direita */
@Component({
  selector: 'app-client-header',
  imports: [IonIcon, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <span class="brand"><img class="brand__logo" src="/img/petzone-logo.png" alt="PetZone" width="180" height="38" /></span>
      <div class="app-header__actions">
        <a class="icon-btn profile-btn" routerLink="/client/profile" routerLinkActive="is-active"
          ariaCurrentWhenActive="page" aria-label="Meu perfil" title="Meu perfil">
          <ion-icon name="person-circle-outline" aria-hidden="true"></ion-icon>
        </a>
        <button type="button" class="btn btn--ghost" (click)="logout()">
          <ion-icon name="log-out-outline" aria-hidden="true"></ion-icon>Sair
        </button>
      </div>
    </header>
  `,
  styles: `
    .app-header { min-height: 56px; }
    .app-header__actions { display: flex; align-items: center; gap: 8px; }
    .profile-btn { border-color: var(--color-brand); color: var(--color-brand-ink); text-decoration: none; }
    .profile-btn ion-icon { font-size: 26px; }
    .profile-btn.is-active { background: var(--color-brand-strong); border-color: var(--color-brand-strong); color: #fff; }
  `,
})
export class ClientHeaderComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  async logout() {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
