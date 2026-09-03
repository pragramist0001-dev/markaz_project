import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// Setup multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // The path is relative to where the server is run (usually `apps/server`)
    // Let's store uploads in `public/uploads`
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.post('/', authenticateAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  
  // Return the path that the frontend can use to display the image
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

export default router;
