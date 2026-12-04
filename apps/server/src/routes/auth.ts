import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';
import { createRateLimiter, getDailySessionKey, getJwtSecret } from '../middleware/security';

const router = Router();
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Juda köp kiriş urinişi. 15 daqiqadan keyin qayta urining.',
});

const PLACEHOLDER_PASSWORDS = new Set([
  'ChangeMeStrongPass!2026',
  'REPLACE_WITH_STRONG_PASSWORD',
  'replace-with-strong-password',
]);

export async function ensureDefaultAdmin() {
  const initUser = process.env.ADMIN_INIT_USERNAME?.trim() || 'admin';
  const rawInitPass = process.env.ADMIN_INIT_PASSWORD?.trim();
  const initPass =
    !rawInitPass || PLACEHOLDER_PASSWORDS.has(rawInitPass)
      ? 'admin123'
      : rawInitPass;

  const count = await prisma.admin.count();
  if (count === 0) {
    const hashedPassword = await bcrypt.hash(initPass, 10);
    await prisma.admin.create({
      data: { username: initUser, password: hashedPassword },
    });
    return;
  }

  // Optional explicit reset on boot when recovering access on an existing server volume
  if (process.env.ADMIN_RESET_ON_BOOT === 'true') {
    const hashedPassword = await bcrypt.hash(initPass, 10);
    await prisma.admin.upsert({
      where: { username: initUser },
      update: { password: hashedPassword },
      create: { username: initUser, password: hashedPassword },
    });
    return;
  }

  // Migrate old template/default passwords seamlessly without overwriting custom admin passwords
  const existing = await prisma.admin.findUnique({ where: { username: initUser } });
  if (!existing) return;

  for (const oldPlaceholder of PLACEHOLDER_PASSWORDS) {
    if (await bcrypt.compare(oldPlaceholder, existing.password)) {
      const hashedPassword = await bcrypt.hash(initPass, 10);
      await prisma.admin.update({
        where: { id: existing.id },
        data: { password: hashedPassword },
      });
      return;
    }
  }

  if (initPass !== 'admin123' && (await bcrypt.compare('admin123', existing.password))) {
    const hashedPassword = await bcrypt.hash(initPass, 10);
    await prisma.admin.update({
      where: { id: existing.id },
      data: { password: hashedPassword },
    });
  }
}

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const cleanUsername = String(req.body?.username ?? '').trim();
    const rawPassword = String(req.body?.password ?? '');
    if (!cleanUsername || !rawPassword) {
      res.status(400).json({ error: 'Login va parolni kiriting' });
      return;
    }

    await ensureDefaultAdmin();

    const admin = await prisma.admin.findUnique({
      where: { username: cleanUsername },
    });

    if (!admin) {
      console.warn(`[auth] Admin login failed (user_not_found): username="${cleanUsername}"`);
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isMatch = admin.password.startsWith('$2')
      ? await bcrypt.compare(rawPassword, admin.password)
      : admin.password === rawPassword;

    if (!isMatch) {
      console.warn(`[auth] Admin login failed (password_mismatch): username="${cleanUsername}"`);
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, loginDay: getDailySessionKey() },
      getJwtSecret(),
      { expiresIn: '24h' }
    );
    res.json({ token, username: admin.username });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', authenticateAdmin, (req, res) => {
  res.json({ user: req.user });
});

router.put('/credentials', authenticateAdmin, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body;
    await ensureDefaultAdmin();

    const currentUsername = req.user?.username || 'admin';
    const admin = await prisma.admin.findUnique({
      where: { username: currentUsername },
    });

    if (!admin) {
      res.status(404).json({ error: 'Admin topilmadi' });
      return;
    }

    const valid = admin.password.startsWith('$2')
      ? await bcrypt.compare(String(currentPassword || ''), admin.password)
      : admin.password === String(currentPassword || '');

    if (!valid) {
      res.status(400).json({ error: 'Joriy parol notöğri' });
      return;
    }

    const updateData: { username?: string; password?: string } = {};
    if (newUsername && String(newUsername).trim()) {
      updateData.username = String(newUsername).trim();
    }
    if (newPassword && String(newPassword).trim().length >= 6) {
      updateData.password = await bcrypt.hash(String(newPassword).trim(), 10);
    } else if (newPassword && String(newPassword).trim().length > 0) {
      res.status(400).json({ error: 'Yangi parol kamida 6 ta belgidan iborat bölişi kerak' });
      return;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ error: 'Özgartiriş uçun yangi maʼlumot kiriting' });
      return;
    }

    const updated = await prisma.admin.update({
      where: { id: admin.id },
      data: updateData,
    });

    const token = jwt.sign(
      { id: updated.id, username: updated.username, loginDay: getDailySessionKey() },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    res.json({ success: true, username: updated.username, token });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Parolni yangilaşda xatolik' });
  }
});

export default router;
