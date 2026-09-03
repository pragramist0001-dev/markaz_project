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
  try {
    const { name, role, text, rating, avatar } = req.body;
    const testimonial = await prisma.testimonial.update({
      where: { id: Number(req.params.id) },
      data: { name: String(name), role: String(role), text: String(text), rating: Number(rating) || 5, avatar: avatar || null }
    });
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update testimonial' });
  }
});

// Delete testimonial
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  try {
    await prisma.testimonial.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete testimonial' });
  }
});

export default router;
