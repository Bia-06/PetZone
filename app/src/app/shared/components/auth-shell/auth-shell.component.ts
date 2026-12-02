import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';

/**
 * Moldura das telas de autenticação: foto do pet shop no topo + cartão branco.
 * Com [back], mostra o botão "Voltar" embaixo do formulário.
 */
@Component({
  selector: 'app-auth-shell',
  imports: [IonContent, IonIcon, RouterLink],
  templateUrl: './auth-shell.component.html',
  styleUrl: './auth-shell.component.scss',
})
export class AuthShellComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  back = input<string | null>(null);
  backLabel = input<string>('Voltar');
}
