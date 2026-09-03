import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// Get all settings as object
router.get('/', async (req: any, res: any) => {
  try {
    const settings = await prisma.siteSettings.findMany();
    const settingsMap = settings.reduce((acc: any, s: any) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Upsert setting by key
router.put('/:key', authenticateAdmin, async (req: any, res: any) => {
  const key = String(req.params.key);
  const { value } = req.body;
  try {
    const setting = await prisma.siteSettings.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) }
    });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save setting' });
  }
});

// Bulk upsert settings
router.post('/bulk', authenticateAdmin, async (req: any, res: any) => {
  const { settings } = req.body; // { key: value, ... }
  try {
    const results = await Promise.all(
      Object.entries(settings).map(([key, value]: [string, any]) =>
        prisma.siteSettings.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) }
        })
      )
    );
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

export default router;
