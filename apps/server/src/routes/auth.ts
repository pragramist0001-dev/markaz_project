import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Hardcoded for now. Can be replaced with DB check later.
  if (username === 'admin' && password === 'admin123') {
    const token = jwt.sign({ username }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

import { authenticateAdmin } from '../middleware/auth';

router.get('/me', authenticateAdmin, (req, res) => {
  res.json({ user: req.user });
});

export default router;
