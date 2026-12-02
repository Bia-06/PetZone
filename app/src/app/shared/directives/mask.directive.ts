import { Directive, HostListener, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { MAX_LENGTH, MaskKind, applyMask } from '../utils/masks';

/** Máscara de digitação: <input appMask="cpf" formControlName="cpf" /> */
@Directive({
  selector: 'input[appMask]',
  host: { '[attr.maxlength]': 'max()', '[attr.inputmode]': '"numeric"' },
})
export class MaskDirective {
  appMask = input.required<MaskKind>();
  private control = inject(NgControl, { optional: true, self: true });

  max = () => MAX_LENGTH[this.appMask()];

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const el = event.target as HTMLInputElement;
    const masked = applyMask(this.appMask(), el.value);
    if (masked !== el.value) {
      el.value = masked;
      this.control?.control?.setValue(masked, { emitEvent: true });
    }
  }
}
