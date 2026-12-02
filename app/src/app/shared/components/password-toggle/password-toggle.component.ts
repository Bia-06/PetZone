import { Component, input, signal } from '@angular/core';
import { IonIcon } from '@ionic/angular';

/**
 * Botão "mostrar senha" para usar dentro de .input-wrap, ao lado do <input>.
 * Uso: <app-password-toggle [for]="campo" /> com #campo no input.
 */
@Component({
  selector: 'app-password-toggle',
  imports: [IonIcon],
  template: `
    <button type="button" class="input-wrap__btn" (click)="toggle()"
      [attr.aria-label]="visible() ? 'Ocultar senha' : 'Mostrar senha'" [attr.aria-pressed]="visible()">
      <ion-icon [name]="visible() ? 'eye-off-outline' : 'eye-outline'" aria-hidden="true"></ion-icon>
    </button>
  `,
  styles: `:host { display: contents; }`,
})
export class PasswordToggleComponent {
  for = input.required<HTMLInputElement>();
  visible = signal(false);

  toggle() {
    this.visible.update((v) => !v);
    this.for().type = this.visible() ? 'text' : 'password';
  }
}
