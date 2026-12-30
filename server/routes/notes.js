import { Router } from 'express';
import Note from '../models/Note.js';

const router = Router();
const notFound = res => res.status(404).json({ message: 'Note not found' });
const pick = ({ title, content, pinned } = {}) =>
  Object.fromEntries(Object.entries({ title, content, pinned }).filter(([, v]) => v !== undefined));

router.get('/', async (req, res) => {
  const q = String(req.query.search || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = q
    ? { $or: [{ title: { $regex: q, $options: 'i' } }, { content: { $regex: q, $options: 'i' } }] }
    : {};
  res.json(await Note.find(filter).sort({ pinned: -1, updatedAt: -1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Note.create(pick(req.body)));
});

router.put('/:id', async (req, res) => {
  const note = await Note.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  note ? res.json(note) : notFound(res);
});

router.delete('/:id', async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  note ? res.status(204).end() : notFound(res);
});

export default router;
