export type UserRole = 'CLIENT' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  /** Conta criada no balcão com senha provisória: precisa trocar no primeiro acesso */
  mustChangePassword?: boolean;
}

export interface Address {
  zip: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
}

export interface Profile extends User {
  cpf: string | null;
  address: Address;
}

/** Endereço em uma linha, ou vazio se incompleto */
export const formatAddress = (a?: Address | null): string => {
  if (!a?.street || !a.number) return '';
  const comp = a.complement ? `, ${a.complement}` : '';
  return `${a.street}, ${a.number}${comp} - ${a.district}, ${a.city}/${a.state}`;
};
