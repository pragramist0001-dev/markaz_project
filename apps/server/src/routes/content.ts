import { Router } from 'express';
import prisma from '../db';

const router = Router();

// Get all content
router.get('/', async (req, res) => {
  try {
    const contents = await prisma.content.findMany();
    // Convert array to object { key: { uz, ru, en } }
    const contentMap = contents.reduce((acc: any, item) => {
      acc[item.key] = { uz: item.uz, ru: item.ru, en: item.en };
      return acc;
    }, {});
    res.json(contentMap);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

import { authenticateAdmin } from '../middleware/auth';

// Update or Create content by key (Admin only)
router.put('/:key', authenticateAdmin, async (req: any, res: any) => {
  const key = String(req.params.key);
  const { uz, ru, en } = req.body;
  try {
    const content = await prisma.content.upsert({
      where: { key },
      update: { uz: String(uz || ''), ru: String(ru || ''), en: String(en || '') },
      create: { key, uz: String(uz || ''), ru: String(ru || ''), en: String(en || '') },
    });
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save content' });
  }
});

// Bulk update or create content (Admin only)
router.post('/bulk', authenticateAdmin, async (req: any, res: any) => {
  const { items } = req.body; // { key: { uz, ru, en }, ... }
  if (!items || typeof items !== 'object') {
    return res.status(400).json({ error: 'Invalid content payload' });
  }
  try {
    const results = await Promise.all(
      Object.entries(items).map(([key, val]: [string, any]) =>
        prisma.content.upsert({
          where: { key },
          update: { uz: String(val?.uz || ''), ru: String(val?.ru || ''), en: String(val?.en || '') },
          create: { key, uz: String(val?.uz || ''), ru: String(val?.ru || ''), en: String(val?.en || '') },
        })
      )
    );
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save content' });
  }
});

export default router;
