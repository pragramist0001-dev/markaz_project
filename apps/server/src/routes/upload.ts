import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { authenticateAdmin } from '../middleware/auth';
import { isAllowedImageUpload } from '../middleware/security';

const router = Router();

const uploadsDir = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(__dirname, '../../public/uploads')
);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Setup multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (isAllowedImageUpload(file.originalname || '', file.mimetype || '')) {
      cb(null, true);
    } else {
      cb(new Error('Faqat xavfsiz rasm fayllarini yuklash mumkin (JPG, PNG, WEBP, GIF)'));
    }
  }
});

router.post('/', authenticateAdmin, (req, res) => {
  upload.single('file')(req, res, (err: any) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Faylni yuklashda xatolik' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'Rasm fayli tanlanmadi' });
      return;
    }

    // Return the path that the frontend can use to display the image
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });
});

export default router;
