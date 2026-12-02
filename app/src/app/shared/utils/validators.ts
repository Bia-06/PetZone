import { ValidatorFn } from '@angular/forms';
import { onlyDigits } from './masks';

/** CPF válido pelos dígitos verificadores */
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export const cpfValidator: ValidatorFn = (c) => (!c.value || isValidCpf(c.value) ? null : { cpf: true });

/** Telefone com DDD: 10 ou 11 dígitos */
export const phoneValidator: ValidatorFn = (c) =>
  !c.value || /^\d{10,11}$/.test(onlyDigits(c.value)) ? null : { phone: true };

export const cepValidator: ValidatorFn = (c) => (!c.value || onlyDigits(c.value).length === 8 ? null : { cep: true });

/** Grupo com "password" e "confirm" iguais */
export const matchValidator = (a: string, b: string): ValidatorFn => (group) =>
  group.get(a)?.value === group.get(b)?.value ? null : { mismatch: true };
