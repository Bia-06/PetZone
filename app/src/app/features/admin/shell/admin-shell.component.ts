import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';

/** Painel do admin: barra de abas inferior (Agenda, Clientes), igual à do cliente */
@Component({
  selector: 'app-admin-shell',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" aria-label="Navegação do painel">
        <ion-tab-button tab="schedule">
          <ion-icon name="calendar-outline" aria-hidden="true"></ion-icon>
          <ion-label>Agenda</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="clients">
          <ion-icon name="people-outline" aria-hidden="true"></ion-icon>
          <ion-label>Clientes</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    ion-tab-bar {
      --border: 1px solid #c9c9cd;
      min-height: 64px;
      padding: 6px 0 calc(env(safe-area-inset-bottom, 0px) + 6px);
      box-shadow: none;
    }
    ion-tab-button {
      --color: #717173;
      --color-selected: var(--color-brand-strong);
      min-height: 44px;
    }
    ion-tab-button ion-icon { font-size: 24px; }
    ion-label { margin: 4px 0 0; font: 500 12px/16px var(--font-ui); }
  `,
})
export class AdminShellComponent {}
