import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonIcon, ViewWillEnter } from '@ionic/angular';
import { ApiService, apiError } from '../../../core/services/api';
import { AuthService } from '../../../core/services/auth';
import { Profile, formatAddress } from '../../../core/models/user.model';
import { ClientHeaderComponent } from '../../../shared/components/client-header/client-header.component';
import { AddressFieldsComponent, addressGroup } from '../../../shared/components/address-fields/address-fields.component';
import { PasswordToggleComponent } from '../../../shared/components/password-toggle/password-toggle.component';
import { MaskDirective } from '../../../shared/directives/mask.directive';
import { showInvalid } from '../../../shared/utils/form-errors';
import { applyMask, onlyDigits } from '../../../shared/utils/masks';
import { cpfValidator, matchValidator, phoneValidator } from '../../../shared/utils/validators';

/** Meu perfil: dados pessoais, endereço (busca e entrega) e senha */
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, IonContent, IonIcon, ClientHeaderComponent, AddressFieldsComponent, PasswordToggleComponent, MaskDirective],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements ViewWillEnter {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);

  loading = signal(true);
  loadError = signal('');
  profile = signal<Profile | null>(null);
  readonly formatAddress = formatAddress;

  // Dados pessoais + endereço (salvos juntos)
  saving = signal(false);
  saveError = signal('');
  saveMessage = signal('');
  editAddress = signal(false);

  data = this.fb.nonNullable.group({
    name: ['', Validators.required],
    cpf: ['', [Validators.required, cpfValidator]],
    phone: ['', [Validators.required, phoneValidator]],
  });
  address = addressGroup(this.fb);

  // Senha
  passSaving = signal(false);
  passError = signal('');
  passMessage = signal('');
  pass = this.fb.nonNullable.group(
    {
      current: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    },
    { validators: matchValidator('password', 'confirm') }
  );

  show = (name: string) => showInvalid(this.data.get(name));
  showPass = (name: string) => showInvalid(this.pass.get(name));
  passMismatch = () => this.pass.hasError('mismatch') && this.pass.controls.confirm.touched;

  async ionViewWillEnter() {
    this.loadError.set('');
    try {
      this.fill(await this.api.me());
    } catch (e) {
      this.loadError.set(apiError(e, 'Não foi possível carregar seu perfil.'));
    } finally {
      this.loading.set(false);
    }
  }

  private fill(p: Profile) {
    this.profile.set(p);
    this.data.reset({
      name: p.name,
      cpf: p.cpf ? applyMask('cpf', p.cpf) : '',
      phone: p.phone ? applyMask('phone', p.phone) : '',
    });
    this.address.reset(addressGroup(this.fb, p.address).getRawValue());
    this.editAddress.set(!formatAddress(p.address));
  }

  async save() {
    const hasAddress = Object.values(this.address.getRawValue()).some((v) => String(v).trim());
    if (this.data.invalid || (hasAddress && this.address.invalid)) {
      this.data.markAllAsTouched();
      if (hasAddress) this.address.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.saveError.set('');
    this.saveMessage.set('');
    try {
      const d = this.data.getRawValue();
      const a = this.address.getRawValue();
      const p = await this.api.updateMe({
        name: d.name,
        cpf: onlyDigits(d.cpf),
        phone: onlyDigits(d.phone),
        address: hasAddress ? { ...a, zip: onlyDigits(a.zip), state: a.state.toUpperCase() } : { zip: '' },
      });
      this.fill(p);
      // Atualiza o nome usado na saudação
      const u = this.auth.user();
      if (u) await this.auth.setUser({ ...u, name: p.name, phone: p.phone });
      this.saveMessage.set('Dados salvos.');
    } catch (e) {
      this.saveError.set(apiError(e, 'Não foi possível salvar. Tente de novo.'));
    } finally {
      this.saving.set(false);
    }
  }

  async removeAddress() {
    this.address.reset(addressGroup(this.fb).getRawValue());
    await this.save();
    this.editAddress.set(true);
  }

  async changePassword() {
    if (this.pass.invalid) {
      this.pass.markAllAsTouched();
      return;
    }
    this.passSaving.set(true);
    this.passError.set('');
    this.passMessage.set('');
    try {
      const { current, password } = this.pass.getRawValue();
      await this.auth.changePassword(password, current);
      this.pass.reset();
      this.passMessage.set('Senha alterada.');
    } catch (e) {
      this.passError.set(apiError(e, 'Não foi possível trocar a senha.'));
    } finally {
      this.passSaving.set(false);
    }
  }
}
