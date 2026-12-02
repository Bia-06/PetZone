/** Senha provisória dos clientes cadastrados no balcão (troca obrigatória no primeiro acesso) */
export const DEFAULT_PASSWORD = 'petzone123';

export const onlyDigits = (v: unknown) => String(v ?? '').replace(/\D/g, '');

/** Valida CPF pelos dígitos verificadores */
export function isValidCpf(value: unknown): boolean {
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

/** Telefone brasileiro com DDD: 10 ou 11 dígitos */
export const isValidPhone = (value: unknown) => /^\d{10,11}$/.test(onlyDigits(value));

export const ADDRESS_FIELDS = [
  'address_zip', 'address_street', 'address_number', 'address_complement',
  'address_district', 'address_city', 'address_state',
] as const;

/** Endereço em uma linha: "Rua X, 123 - Centro, Bauru/SP" */
export function formatAddress(u: Record<string, any>): string | null {
  if (!u.address_street || !u.address_number) return null;
  const comp = u.address_complement ? `, ${u.address_complement}` : '';
  return `${u.address_street}, ${u.address_number}${comp} - ${u.address_district ?? ''}, ${u.address_city ?? ''}/${u.address_state ?? ''}`;
}

/**
 * Converte o endereço vindo do app para as colunas da tabela users.
 * Vazio = sem endereço (tudo nulo). Preenchido = precisa estar completo.
 */
export function addressColumns(a: any): { error?: string; columns: Record<string, string | null> } {
  const empty = Object.fromEntries(ADDRESS_FIELDS.map((f) => [f, null]));
  const filled = a && [a.zip, a.street, a.number, a.district, a.city, a.state].some((v) => String(v ?? '').trim());
  if (!filled) return { columns: empty };

  if (onlyDigits(a.zip).length !== 8 || !a.street?.trim() || !a.number?.trim() || !a.district?.trim() ||
      !a.city?.trim() || !/^[A-Za-z]{2}$/.test(a.state ?? '')) {
    return { error: 'Complete o endereço: CEP, rua, número, bairro, cidade e UF.', columns: empty };
  }
  return {
    columns: {
      address_zip: onlyDigits(a.zip),
      address_street: a.street.trim(),
      address_number: a.number.trim(),
      address_complement: a.complement?.trim() || null,
      address_district: a.district.trim(),
      address_city: a.city.trim(),
      address_state: a.state.toUpperCase(),
    },
  };
}
