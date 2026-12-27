import { Router } from 'express';
import Service from '../models/Service.js';
import { protect, adminOnly } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const filter = { active: true };
    if (req.query.type && ['flight','boat','car','stay'].includes(req.query.type)) filter.type = req.query.type;
    if (req.query.search) filter.$or = [{ title: new RegExp(req.query.search, 'i') }, { location: new RegExp(req.query.search, 'i') }];
    if (req.query.featured === 'true') filter.featured = true;
    res.json(await Service.find(filter).sort({ featured: -1, createdAt: -1 }));
  } catch (e) { next(e); }
});
router.post('/', protect, adminOnly, async (req, res, next) => {
  try { res.status(201).json(await Service.create(req.body)); } catch (e) { next(e); }
});
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const item = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Service not found.' });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try { await Service.findByIdAndDelete(req.params.id); res.json({ message: 'Service removed.' }); } catch (e) { next(e); }
});
export default router;
