export type MaskKind = 'cpf' | 'phone' | 'cep';

export const onlyDigits = (v: string | null | undefined) => (v ?? '').replace(/\D/g, '');

/** Formata enquanto a pessoa digita */
export function applyMask(kind: MaskKind, value: string): string {
  const d = onlyDigits(value);
  switch (kind) {
    case 'cpf': {
      const v = d.slice(0, 11);
      return v
        .replace(/^(\d{3})(\d)/, '$1.$2')
        .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
    }
    case 'phone': {
      const v = d.slice(0, 11);
      if (v.length <= 2) return v.length ? `(${v}` : '';
      if (v.length <= 6) return `(${v.slice(0, 2)}) ${v.slice(2)}`;
      if (v.length <= 10) return `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
      return `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    }
    case 'cep': {
      const v = d.slice(0, 8);
      return v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v;
    }
  }
}

export const MAX_LENGTH: Record<MaskKind, number> = { cpf: 14, phone: 15, cep: 9 };
