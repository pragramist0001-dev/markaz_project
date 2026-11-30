import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// Get all testimonials
router.get('/', async (req: any, res: any) => {
  try {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch testimonials' });
  }
});

// Create testimonial
router.post('/', authenticateAdmin, async (req: any, res: any) => {
  try {
    const { name, role, text, rating, avatar } = req.body;
    const testimonial = await prisma.testimonial.create({
      data: { name: String(name), role: String(role), text: String(text), rating: Number(rating) || 5, avatar: avatar || null }
    });
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create testimonial' });
  }
});

// Update testimonial
router.put('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid testimonial ID' });
  try {
    const { name, role, text, rating, avatar } = req.body;
    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: { name: String(name), role: String(role), text: String(text), rating: Number(rating) || 5, avatar: avatar || null }
    });
    res.json(testimonial);
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Testimonial not found' });
    res.status(500).json({ error: 'Failed to update testimonial' });
  }
});

// Delete testimonial
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid testimonial ID' });
  try {
    await prisma.testimonial.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Testimonial not found' });
    res.status(500).json({ error: 'Failed to delete testimonial' });
  }
});

export default router;
