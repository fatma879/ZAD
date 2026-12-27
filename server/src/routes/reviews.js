import { Router } from 'express';
import Review from '../models/Review.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try { res.json(await Review.find(req.query.service ? { service: req.query.service } : {}).populate('user', 'name').populate('service', 'title').sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.post('/', protect, async (req, res, next) => {
  try {
    const { service, rating, comment } = req.body;
    if (!service || !rating || !comment) return res.status(400).json({ message: 'Service, rating, and comment are required.' });
    res.status(201).json(await Review.create({ user: req.user._id, service, rating, comment }));
  } catch (e) { next(e); }
});
export default router;
