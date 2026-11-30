import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// Get all mentors
router.get('/', async (req: any, res: any) => {
  try {
    const mentors = await prisma.mentor.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(mentors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mentors' });
  }
});

// Get mentor by ID
router.get('/:id', async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid mentor ID' });
  try {
    const mentor = await prisma.mentor.findUnique({ where: { id } });
    if (!mentor) return res.status(404).json({ error: 'Mentor not found' });
    res.json(mentor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mentor' });
  }
});

// Create mentor
router.post('/', authenticateAdmin, async (req: any, res: any) => {
  try {
    const { name, role, tag, experience, students, image, colorGradient, fullDesc, skills, courses, rating, github, instagram, telegram, email } = req.body;
    const mentor = await prisma.mentor.create({
      data: {
        name: String(name || ''),
        role: String(role || ''),
        tag: String(tag || ''),
        experience: String(experience || ''),
        students: String(students || ''),
        image: image || null,
        colorGradient: String(colorGradient || 'from-[#76C043] to-[#4CAF50]'),
        fullDesc: String(fullDesc || ''),
        skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
        courses: typeof courses === 'string' ? courses : JSON.stringify(courses || []),
        rating: String(rating || '5.0'),
        github: github || null,
        instagram: instagram || null,
        telegram: telegram || null,
        email: email || null,
      }
    });
    res.json(mentor);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create mentor', detail: error.message });
  }
});

// Update mentor
router.put('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid mentor ID' });
  try {
    const { name, role, tag, experience, students, image, colorGradient, fullDesc, skills, courses, rating, github, instagram, telegram, email } = req.body;
    const mentor = await prisma.mentor.update({
      where: { id },
      data: {
        name: String(name || ''),
        role: String(role || ''),
        tag: String(tag || ''),
        experience: String(experience || ''),
        students: String(students || ''),
        image: image !== undefined ? (image || null) : undefined,
        colorGradient: String(colorGradient || 'from-[#76C043] to-[#4CAF50]'),
        fullDesc: String(fullDesc || ''),
        skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
        courses: typeof courses === 'string' ? courses : JSON.stringify(courses || []),
        rating: String(rating || '5.0'),
        github: github !== undefined ? (github || null) : undefined,
        instagram: instagram !== undefined ? (instagram || null) : undefined,
        telegram: telegram !== undefined ? (telegram || null) : undefined,
        email: email !== undefined ? (email || null) : undefined,
      }
    });
    res.json(mentor);
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Mentor not found' });
    res.status(500).json({ error: 'Failed to update mentor', detail: error.message });
  }
});

// Delete mentor
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid mentor ID' });
  try {
    await prisma.mentor.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Mentor not found' });
    res.status(500).json({ error: 'Failed to delete mentor' });
  }
});

export default router;
