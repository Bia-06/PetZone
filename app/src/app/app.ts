import { Component, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline, arrowBackOutline, bandageOutline, calendarOutline, callOutline, chevronBackOutline,
  chevronForwardOutline, closeOutline, cutOutline, homeOutline, logOutOutline, mailOutline,
  medkitOutline, pawOutline, peopleOutline, personAddOutline, searchOutline, timeOutline,
  trashOutline, waterOutline, imageOutline, arrowForwardOutline, keyOutline, checkmarkOutline, locationOutline, personCircleOutline, storefrontOutline, carOutline, cameraOutline, eyeOffOutline, eyeOutline,
} from 'ionicons/icons';

// Ícones de linha (ionicons -outline), registrados uma vez para usar com name="..."
addIcons({
  addOutline, arrowBackOutline, bandageOutline, calendarOutline, callOutline, chevronBackOutline,
  chevronForwardOutline, closeOutline, cutOutline, homeOutline, logOutOutline, mailOutline,
  medkitOutline, pawOutline, peopleOutline, personAddOutline, searchOutline, timeOutline,
  trashOutline, waterOutline, imageOutline, arrowForwardOutline, keyOutline, checkmarkOutline, locationOutline, personCircleOutline, storefrontOutline, carOutline, cameraOutline, eyeOffOutline, eyeOutline,
});

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  constructor() {
    // Ao trocar de tela, o Ionic esconde a anterior com aria-hidden. Tirar o foco do link clicado
    // evita que o foco fique preso numa tela escondida (aviso de acessibilidade do navegador).
    inject(Router).events.subscribe((e) => {
      if (e instanceof NavigationStart) (document.activeElement as HTMLElement | null)?.blur();
    });
  }
}
