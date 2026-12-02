import { Router } from 'express';
import { PET_PHOTOS_BUCKET, supabase } from '../db';
import { auth } from '../middleware/auth';

const router = Router();
router.use(auth);

const SPECIES = ['DOG', 'CAT', 'OTHER'];

// Pets do cliente logado
router.get('/', async (req, res) => {
  const { id } = (req as any).user;
  const { data, error } = await supabase
    .from('pets').select('*').eq('owner_id', id).order('name');
  if (error) throw error;
  res.json(data);
});

// Cadastrar pet
router.post('/', async (req, res) => {
  const { id } = (req as any).user;
  const { name, species, breed, weight, birth_date, notes } = req.body;
  if (!name?.trim() || !SPECIES.includes(species) || !breed?.trim()) {
    return res.status(400).json({ message: 'Informe nome, espécie e raça do pet.' });
  }
  const { data, error } = await supabase
    .from('pets')
    .insert({
      owner_id: id,
      name: name.trim(),
      species,
      breed: breed.trim(),
      weight: weight === '' || weight == null ? null : Number(weight),
      birth_date: birth_date || null,
      notes: notes?.trim() || null,
    })
    .select()
    .single();
  if (error) throw error;
  res.status(201).json(data);
});

// Foto do pet: o app envia a imagem já reduzida como data URL (JPEG/PNG/WebP, até 2 MB)
router.post('/:petId/photo', async (req, res) => {
  const { id } = (req as any).user;
  const match = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(req.body?.dataUrl ?? '');
  if (!match) return res.status(400).json({ message: 'Envie uma imagem JPG, PNG ou WebP.' });

  const { data: pet } = await supabase
    .from('pets').select('id, photo_url').eq('id', req.params.petId).eq('owner_id', id).maybeSingle();
  if (!pet) return res.status(404).json({ message: 'Pet não encontrado.' });

  const bytes = Buffer.from(match[3], 'base64');
  if (bytes.length > 2 * 1024 * 1024) return res.status(400).json({ message: 'A foto precisa ter até 2 MB.' });

  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  const path = `${id}/${pet.id}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from(PET_PHOTOS_BUCKET).upload(path, bytes, { contentType: match[1] });
  if (up.error) throw up.error;

  // Remove a foto anterior para não acumular arquivos
  const old = pet.photo_url?.split(`/${PET_PHOTOS_BUCKET}/`)[1];
  if (old) await supabase.storage.from(PET_PHOTOS_BUCKET).remove([old]);

  const photo_url = supabase.storage.from(PET_PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
  const { data, error } = await supabase.from('pets').update({ photo_url }).eq('id', pet.id).select().single();
  if (error) throw error;
  res.json(data);
});

// Remover pet (só se for do cliente e não tiver agendamentos)
router.delete('/:petId', async (req, res) => {
  const { id } = (req as any).user;
  const { count } = await supabase
    .from('appointments').select('id', { count: 'exact' })
    .eq('pet_id', req.params.petId).limit(1);
  if (count) {
    return res.status(409).json({ message: 'Este pet tem agendamentos e não pode ser removido.' });
  }
  const { error } = await supabase
    .from('pets').delete().eq('id', req.params.petId).eq('owner_id', id);
  if (error) throw error;
  res.status(204).end();
});

export default router;
