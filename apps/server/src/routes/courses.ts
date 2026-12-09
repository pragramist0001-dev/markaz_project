import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// Get all courses
router.get('/', async (req: any, res: any) => {
  try {
    const courses = await prisma.course.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Get course by ID
router.get('/:id', async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid course ID' });
  try {
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// Create course
router.post('/', authenticateAdmin, async (req: any, res: any) => {
  try {
    const { name, duration, price, iconName, color, students, description, category, format, fullDescription, features, requirements, image, isNewCourse, isNewGroup } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Kurs nomi majburiy' });
    }
    const course = await prisma.course.create({
      data: {
        name: String(name).trim(),
        duration: String(duration || ''),
        price: String(price || ''),
        iconName: String(iconName || 'Monitor'),
        color: String(color || '#76C043'),
        students: String(students || '0+'),
        description: String(description || ''),
        category: String(category || 'Dasturlaş'),
        format: String(format || 'Offline / Online'),
        fullDescription: String(fullDescription || ''),
        features: typeof features === 'string' ? features : JSON.stringify(features || []),
        requirements: typeof requirements === 'string' ? requirements : JSON.stringify(requirements || []),
        image: image || null,
        isNewCourse: Boolean(isNewCourse),
        isNewGroup: Boolean(isNewGroup),
      }
    });
    res.json(course);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create course', detail: error.message });
  }
});

// Update course
router.put('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid course ID' });
  try {
    const { name, duration, price, iconName, color, students, description, category, format, fullDescription, features, requirements, image, isNewCourse, isNewGroup } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Kurs nomi majburiy' });
    }
    const course = await prisma.course.update({
      where: { id },
      data: {
        name: String(name).trim(),
        duration: String(duration || ''),
        price: String(price || ''),
        iconName: String(iconName || 'Monitor'),
        color: String(color || '#76C043'),
        students: String(students || '0+'),
        description: String(description || ''),
        category: String(category || 'Dasturlaş'),
        format: String(format || 'Offline / Online'),
        fullDescription: String(fullDescription || ''),
        features: typeof features === 'string' ? features : JSON.stringify(features || []),
        requirements: typeof requirements === 'string' ? requirements : JSON.stringify(requirements || []),
        image: image !== undefined ? (image || null) : undefined,
        isNewCourse: Boolean(isNewCourse),
        isNewGroup: Boolean(isNewGroup),
      }
    });
    res.json(course);
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Course not found' });
    res.status(500).json({ error: 'Failed to update course', detail: error.message });
  }
});

// Delete course
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid course ID' });
  try {
    await prisma.course.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Course not found' });
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

export default router;
