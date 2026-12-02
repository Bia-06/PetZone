import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';
import { PasswordToggleComponent } from '../../../shared/components/password-toggle/password-toggle.component';
import { showInvalid } from '../../../shared/utils/form-errors';
import { firstName } from '../../../shared/utils/format';
import { matchValidator } from '../../../shared/utils/validators';

/** Primeiro acesso: troca obrigatória da senha provisória criada no balcão */
@Component({
  selector: 'app-first-access',
  imports: [ReactiveFormsModule, AuthShellComponent, PasswordToggleComponent],
  templateUrl: './first-access.component.html',
})
export class FirstAccessComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  name = computed(() => firstName(this.auth.user()?.name));
  loading = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: matchValidator('password', 'confirmPassword') }
  );

  show = (name: string) => showInvalid(this.form.get(name));
  mismatch = () => this.form.hasError('mismatch') && this.form.controls.confirmPassword.touched;
  confirmInvalid = () => this.show('confirmPassword') || this.mismatch();

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      const user = await this.auth.changePassword(this.form.getRawValue().password);
      await this.router.navigateByUrl(this.auth.homeRoute(user.role), { replaceUrl: true });
    } catch (e: any) {
      this.error.set(e?.error?.message ?? 'Não foi possível salvar a senha. Tente de novo.');
    } finally {
      this.loading.set(false);
    }
  }

  /** Sair e voltar para o login (ex.: entrou na conta errada) */
  async leave() {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
