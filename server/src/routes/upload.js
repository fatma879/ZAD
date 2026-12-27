import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { protect, adminOnly } from '../middleware/auth.js';
const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_, file, cb) => cb(null, file.mimetype.startsWith('image/')) });
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose an image file (max 5MB).' });
  if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ message: 'Configure Cloudinary credentials in server .env first.' });
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'zad-travel' }, (error, data) => error ? reject(error) : resolve(data));
      stream.end(req.file.buffer);
    });
    res.json({ url: result.secure_url });
  } catch (e) { res.status(500).json({ message: e.message || 'Image upload failed.' }); }
});
export default router;
