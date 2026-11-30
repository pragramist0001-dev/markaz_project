import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

const PRIVATE_KEYS = new Set(['tg_bot_token', 'tg_chat_id']);

// Get all public settings as object
router.get('/', async (req: any, res: any) => {
  try {
    const settings = await prisma.siteSettings.findMany();
    const settingsMap = settings.reduce((acc: any, s: any) => {
      if (!PRIVATE_KEYS.has(s.key)) {
        acc[s.key] = s.value;
      }
      return acc;
    }, {});
    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Get all settings including private ones (Admin only)
router.get('/admin', authenticateAdmin, async (req: any, res: any) => {
  try {
    const settings = await prisma.siteSettings.findMany();
    const settingsMap = settings.reduce((acc: any, s: any) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin settings' });
  }
});

// Upsert setting by key
router.put('/:key', authenticateAdmin, async (req: any, res: any) => {
  const key = String(req.params.key);
  const { value } = req.body;
  try {
    const strVal = value === null || value === undefined ? '' : String(value);
    const setting = await prisma.siteSettings.upsert({
      where: { key },
      update: { value: strVal },
      create: { key, value: strVal }
    });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save setting' });
  }
});

// Bulk upsert settings
router.post('/bulk', authenticateAdmin, async (req: any, res: any) => {
  const { settings } = req.body; // { key: value, ... }
  if (!settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Invalid settings payload' });
  }
  try {
    const entries = Object.entries(settings).filter(([, value]) => value !== undefined);
    const results = await Promise.all(
      entries.map(([key, value]: [string, any]) => {
        const strVal = value === null ? '' : String(value);
        return prisma.siteSettings.upsert({
          where: { key },
          update: { value: strVal },
          create: { key, value: strVal }
        });
      })
    );
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

export default router;
