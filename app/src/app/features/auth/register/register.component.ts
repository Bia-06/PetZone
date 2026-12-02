import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';
import { PasswordToggleComponent } from '../../../shared/components/password-toggle/password-toggle.component';
import { MaskDirective } from '../../../shared/directives/mask.directive';
import { showInvalid } from '../../../shared/utils/form-errors';
import { onlyDigits } from '../../../shared/utils/masks';
import { cpfValidator, matchValidator, phoneValidator } from '../../../shared/utils/validators';

type Step = 1 | 2 | 3;

const STEPS: Record<Step, { title: string; fields: string[] }> = {
  1: { title: 'Sobre você', fields: ['name', 'cpf'] },
  2: { title: 'Como falamos com você', fields: ['email', 'phone'] },
  3: { title: 'Crie sua senha', fields: ['password', 'confirmPassword'] },
};

/** Criar conta em 3 passos curtos (cada passo cabe na tela sem rolar) */
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, AuthShellComponent, PasswordToggleComponent, MaskDirective],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private stepTitle = viewChild<ElementRef<HTMLElement>>('stepTitle');

  readonly STEPS = STEPS;
  readonly steps: Step[] = [1, 2, 3];

  step = signal<Step>(1);
  loading = signal(false);
  error = signal('');
  isLast = computed(() => this.step() === 3);

  form = this.fb.nonNullable.group(
    {
      name: ['', Validators.required],
      cpf: ['', [Validators.required, cpfValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, phoneValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: matchValidator('password', 'confirmPassword') }
  );

  show = (name: string) => showInvalid(this.form.get(name));
  mismatch = () => this.form.hasError('mismatch') && this.form.controls.confirmPassword.touched;
  confirmInvalid = () => this.show('confirmPassword') || this.mismatch();

  private stepValid(step: Step) {
    const ok = STEPS[step].fields.every((f) => this.form.get(f)!.valid);
    return step === 3 ? ok && !this.form.hasError('mismatch') : ok;
  }

  async next() {
    const step = this.step();
    if (!this.stepValid(step)) {
      STEPS[step].fields.forEach((f) => this.form.get(f)!.markAsTouched());
      return;
    }
    if (step === 3) return this.submit();
    this.goTo((step + 1) as Step);
  }

  back() {
    if (this.step() > 1) this.goTo((this.step() - 1) as Step);
  }

  private goTo(step: Step) {
    this.error.set('');
    this.step.set(step);
    // Foco no título do passo: o leitor de tela anuncia a mudança
    setTimeout(() => this.stepTitle()?.nativeElement.focus(), 0);
  }

  private async submit() {
    this.loading.set(true);
    this.error.set('');
    try {
      const { confirmPassword, cpf, phone, ...rest } = this.form.getRawValue();
      const user = await this.auth.register({ ...rest, cpf: onlyDigits(cpf), phone: onlyDigits(phone) });
      await this.router.navigateByUrl(this.auth.homeRoute(user.role));
    } catch (e: any) {
      const msg: string = e?.error?.message ?? 'Não foi possível criar a conta. Tente de novo.';
      this.error.set(msg);
      // Erro de CPF ou e-mail: volta ao passo do campo para corrigir
      if (/cpf/i.test(msg)) this.goTo(1);
      else if (/e-mail|telefone/i.test(msg)) this.goTo(2);
    } finally {
      this.loading.set(false);
    }
  }
}
