import { Component, input, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaskDirective } from '../../directives/mask.directive';
import { showInvalid } from '../../utils/form-errors';
import { onlyDigits } from '../../utils/masks';
import { cepValidator } from '../../utils/validators';
import { Address } from '../../../core/models/user.model';

/** Cria o grupo de campos de endereço (todos obrigatórios, menos complemento) */
export const addressGroup = (fb: FormBuilder, a?: Partial<Address> | null) =>
  fb.nonNullable.group({
    zip: [a?.zip ? `${a.zip.slice(0, 5)}-${a.zip.slice(5)}` : '', [Validators.required, cepValidator]],
    street: [a?.street ?? '', Validators.required],
    number: [a?.number ?? '', Validators.required],
    complement: [a?.complement ?? ''],
    district: [a?.district ?? '', Validators.required],
    city: [a?.city ?? '', Validators.required],
    state: [a?.state ?? '', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
  });

export type AddressGroup = ReturnType<typeof addressGroup>;

/** Campos de endereço com busca automática pelo CEP (ViaCEP) */
@Component({
  selector: 'app-address-fields',
  imports: [ReactiveFormsModule, MaskDirective],
  templateUrl: './address-fields.component.html',
  styles: `
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .row--number { grid-template-columns: 120px 1fr; }
    .row--city { grid-template-columns: 1fr 88px; }
    @media (max-width: 360px) { .row, .row--number { grid-template-columns: 1fr; } }
  `,
})
export class AddressFieldsComponent {
  group = input.required<FormGroup>();
  /** Prefixo dos ids, para não repetir ids na mesma página */
  idPrefix = input('addr');

  lookingUp = signal(false);
  cepMessage = signal('');

  show = (name: string) => showInvalid(this.group().get(name));
  id = (name: string) => `${this.idPrefix()}-${name}`;

  /** Ao completar o CEP, preenche rua, bairro, cidade e UF */
  async onCep() {
    const cep = onlyDigits(this.group().get('zip')!.value);
    this.cepMessage.set('');
    if (cep.length !== 8) return;
    this.lookingUp.set(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (data.erro) {
        this.cepMessage.set('CEP não encontrado. Preencha o endereço manualmente.');
        return;
      }
      this.group().patchValue({
        street: data.logradouro || this.group().get('street')!.value,
        district: data.bairro || this.group().get('district')!.value,
        city: data.localidade,
        state: data.uf,
      });
      this.cepMessage.set('Endereço encontrado. Confira e informe o número.');
      setTimeout(() => document.getElementById(this.id('number'))?.focus(), 0);
    } catch {
      this.cepMessage.set('Não foi possível buscar o CEP. Preencha o endereço manualmente.');
    } finally {
      this.lookingUp.set(false);
    }
  }
}
