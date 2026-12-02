import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonIcon, ViewWillEnter } from '@ionic/angular';
import { AdminHeaderComponent } from '../../../shared/components/admin-header/admin-header.component';
import { ApiService, apiError } from '../../../core/services/api';
import { Client } from '../../../core/models/appointment.model';
import { MaskDirective } from '../../../shared/directives/mask.directive';
import { AddressFieldsComponent, addressGroup } from '../../../shared/components/address-fields/address-fields.component';
import { formatAddress } from '../../../core/models/user.model';
import { showInvalid } from '../../../shared/utils/form-errors';
import { applyMask, onlyDigits } from '../../../shared/utils/masks';
import { cpfValidator, phoneValidator } from '../../../shared/utils/validators';

type Step = 1 | 2 | 3 | 4;

const STEPS: Record<Step, { title: string; fields: string[] }> = {
  1: { title: 'Dados do cliente', fields: ['name', 'cpf'] },
  2: { title: 'Contato', fields: ['email', 'phone'] },
  3: { title: 'Endereço (opcional)', fields: [] },
  4: { title: 'Revisar e cadastrar', fields: [] },
};

/** Senha provisória mostrada para o atendente (a API usa a mesma) */
export const DEFAULT_PASSWORD = 'petzone123';

/** Clientes (admin): cadastro no balcão em passos + lista com busca */
@Component({
  selector: 'app-client-form',
  imports: [ReactiveFormsModule, IonContent, IonIcon, AdminHeaderComponent, MaskDirective, AddressFieldsComponent],
  templateUrl: './client-form.component.html',
  styleUrls: ['./client-form.component.scss'],
})
export class ClientFormComponent implements ViewWillEnter {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private searchTimer?: ReturnType<typeof setTimeout>;
  private stepTitle = viewChild<ElementRef<HTMLElement>>('stepTitle');

  readonly STEPS = STEPS;
  readonly steps: Step[] = [1, 2, 3, 4];
  readonly DEFAULT_PASSWORD = DEFAULT_PASSWORD;
  readonly applyMask = applyMask;

  step = signal<Step>(1);
  saving = signal(false);
  formError = signal('');
  created = signal<Client | null>(null);

  query = signal('');
  loading = signal(true);
  listError = signal('');
  clients = signal<Client[]>([]);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    cpf: ['', [Validators.required, cpfValidator]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, phoneValidator]],
  });

  /** Endereço para busca e entrega: pode ficar em branco */
  address = addressGroup(this.fb);

  show = (name: string) => showInvalid(this.form.get(name));

  hasAddress = () => Object.values(this.address.getRawValue()).some((v) => String(v).trim());

  /** Endereço digitado, em uma linha, para a revisão */
  addressLine = () => {
    const a = this.address.getRawValue();
    return this.hasAddress() ? formatAddress({ ...a, state: a.state.toUpperCase() }) : '';
  };

  ionViewWillEnter() {
    this.search();
  }

  onQuery(value: string) {
    this.query.set(value);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.search(), 300);
  }

  async search() {
    this.loading.set(true);
    this.listError.set('');
    try {
      this.clients.set(await this.api.clients(this.query().trim()));
    } catch (e) {
      this.listError.set(apiError(e, 'Não foi possível carregar os clientes.'));
    } finally {
      this.loading.set(false);
    }
  }

  async next() {
    const step = this.step();
    const fields = STEPS[step].fields;
    if (fields.some((f) => this.form.get(f)!.invalid)) {
      fields.forEach((f) => this.form.get(f)!.markAsTouched());
      return;
    }
    if (step === 3 && this.hasAddress() && this.address.invalid) {
      this.address.markAllAsTouched();
      return;
    }
    if (step === 4) return this.submit();
    this.goTo((step + 1) as Step);
  }

  back() {
    if (this.step() > 1) this.goTo((this.step() - 1) as Step);
  }

  private goTo(step: Step) {
    this.formError.set('');
    this.step.set(step);
    setTimeout(() => this.stepTitle()?.nativeElement.focus(), 0);
  }

  private async submit() {
    this.saving.set(true);
    this.formError.set('');
    try {
      const { cpf, phone, ...rest } = this.form.getRawValue();
      const a = this.address.getRawValue();
      const client = await this.api.createClient({
        ...rest,
        cpf: onlyDigits(cpf),
        phone: onlyDigits(phone),
        address: this.hasAddress() ? { ...a, zip: onlyDigits(a.zip), state: a.state.toUpperCase() } : null,
      });
      this.clients.update((list) => [client, ...list]);
      this.created.set(client);
    } catch (e) {
      const msg = apiError(e, 'Não foi possível cadastrar o cliente.');
      this.formError.set(msg);
      if (/cpf/i.test(msg)) this.goTo(1);
      else if (/e-mail|telefone/i.test(msg)) this.goTo(2);
      else if (/endereço/i.test(msg)) this.goTo(3);
    } finally {
      this.saving.set(false);
    }
  }

  /** Começa um novo cadastro */
  restart() {
    this.form.reset();
    this.address.reset();
    this.created.set(null);
    this.goTo(1);
  }

  initial = (name: string) => name.trim().charAt(0).toUpperCase();
  phoneHref = (phone: string) => `tel:${phone.replace(/\D/g, '')}`;
}
