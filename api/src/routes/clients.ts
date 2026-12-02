import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../db';
import { auth, requireRole } from '../middleware/auth';
import { DEFAULT_PASSWORD, addressColumns, isValidCpf, isValidPhone, onlyDigits } from '../utils';

// Gestão de clientes pelo administrador (balcão)
const router = Router();
router.use(auth, requireRole('ADMIN'));

router.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim().replace(/[,%()]/g, '');
  let query = supabase
    .from('users').select('id, name, email, phone, cpf, pets(count)')
    .eq('role', 'CLIENT').order('name').limit(100);
  if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) throw error;
  res.json(
    data.map(({ pets, ...u }: any) => ({ ...u, pet_count: pets?.[0]?.count ?? 0 }))
  );
});

// Cadastro no balcão: senha provisória padrão, trocada pelo cliente no primeiro acesso
router.post('/', async (req, res) => {
  const { name, email, phone, cpf, address } = req.body;
  if (!name?.trim() || !email) return res.status(400).json({ message: 'Preencha nome e e-mail do cliente.' });
  if (!isValidCpf(cpf)) return res.status(400).json({ message: 'Informe um CPF válido.' });
  if (!isValidPhone(phone)) return res.status(400).json({ message: 'Informe o telefone com DDD.' });
  const parsedAddress = addressColumns(address);
  if (parsedAddress.error) return res.status(400).json({ message: parsedAddress.error });

  const { data: exists } = await supabase.from('users').select('id').eq('email', email).maybeSingle();
  if (exists) return res.status(409).json({ message: 'E-mail já cadastrado' });
  const { data: cpfTaken } = await supabase.from('users').select('id').eq('cpf', onlyDigits(cpf)).maybeSingle();
  if (cpfTaken) return res.status(409).json({ message: 'CPF já cadastrado' });

  const { data, error } = await supabase
    .from('users')
    .insert({
      name: name.trim(), email, phone: onlyDigits(phone), cpf: onlyDigits(cpf),
      password_hash: bcrypt.hashSync(DEFAULT_PASSWORD, 10),
      must_change_password: true,
      role: 'CLIENT',
      ...parsedAddress.columns,
    })
    .select('id, name, email, phone, cpf')
    .single();
  if (error) throw error;
  res.status(201).json({ ...data, pet_count: 0, temporaryPassword: DEFAULT_PASSWORD });
});

export default router;
