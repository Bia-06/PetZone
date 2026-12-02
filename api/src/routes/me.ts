import { Router } from 'express';
import { supabase } from '../db';
import { auth } from '../middleware/auth';
import { ADDRESS_FIELDS, addressColumns, isValidCpf, isValidPhone, onlyDigits } from '../utils';
import { publicUser } from './auth';

// Meu perfil: dados pessoais e endereço para busca e entrega
const router = Router();
router.use(auth);

const PROFILE_COLUMNS = ['id', 'name', 'email', 'phone', 'cpf', 'role', 'must_change_password', ...ADDRESS_FIELDS].join(', ');

const toProfile = (u: any) => ({
  ...publicUser(u),
  cpf: u.cpf,
  address: {
    zip: u.address_zip, street: u.address_street, number: u.address_number,
    complement: u.address_complement, district: u.address_district,
    city: u.address_city, state: u.address_state,
  },
});

router.get('/', async (req, res) => {
  const { id } = (req as any).user;
  const { data, error } = await supabase.from('users').select(PROFILE_COLUMNS).eq('id', id).single();
  if (error) throw error;
  res.json(toProfile(data));
});

router.patch('/', async (req, res) => {
  const { id } = (req as any).user;
  const { name, phone, cpf, address } = req.body;

  if (!name?.trim()) return res.status(400).json({ message: 'Informe seu nome.' });
  if (!isValidPhone(phone)) return res.status(400).json({ message: 'Informe o telefone com DDD.' });
  if (!isValidCpf(cpf)) return res.status(400).json({ message: 'Informe um CPF válido.' });

  const { data: cpfOwner } = await supabase
    .from('users').select('id').eq('cpf', onlyDigits(cpf)).neq('id', id).maybeSingle();
  if (cpfOwner) return res.status(409).json({ message: 'Este CPF já está em outra conta.' });

  const changes: Record<string, unknown> = { name: name.trim(), phone: onlyDigits(phone), cpf: onlyDigits(cpf) };

  // Endereço é opcional, mas se vier precisa estar completo
  if (address !== undefined) {
    const parsed = addressColumns(address);
    if (parsed.error) return res.status(400).json({ message: parsed.error });
    Object.assign(changes, parsed.columns);
  }

  const { data, error } = await supabase.from('users').update(changes).eq('id', id).select(PROFILE_COLUMNS).single();
  if (error) throw error;
  res.json(toProfile(data));
});

export default router;
