import { Router } from 'express';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/['"`’‘]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
  return `${base || 'post'}-${Date.now().toString(36)}`;
}

// Public: Get published blog posts
router.get('/', async (req: any, res: any) => {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blog posts' });
  }
});

// Admin: Get all blog posts (including drafts)
router.get('/admin/all', authenticateAdmin, async (req: any, res: any) => {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blog posts' });
  }
});

// Public: Get single blog post by slug or numeric ID
router.get('/:slugOrId', async (req: any, res: any) => {
  try {
    const param = String(req.params.slugOrId);
    const isNum = /^\d+$/.test(param);
    const post = await prisma.blogPost.findFirst({
      where: isNum ? { id: Number(param) } : { slug: param },
    });
    if (!post) {
      return res.status(404).json({ error: 'Maqola topilmadi' });
    }
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blog post' });
  }
});

// Public: Atomically increment view counter for a blog post
router.post('/:slugOrId/view', async (req: any, res: any) => {
  try {
    const param = String(req.params.slugOrId);
    const isNum = /^\d+$/.test(param);
    const existing = await prisma.blogPost.findFirst({
      where: isNum ? { id: Number(param) } : { slug: param },
      select: { id: true },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Maqola topilmadi' });
    }
    const updated = await prisma.blogPost.update({
      where: { id: existing.id },
      data: { views: { increment: 1 } },
      select: { id: true, views: true },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to increment views' });
  }
});

// Admin: Create blog post
router.post('/', authenticateAdmin, async (req: any, res: any) => {
  try {
    const {
      title,
      slug,
      excerpt,
      content,
      category,
      image,
      author,
      readTime,
      eventDate,
      isFeatured,
      isPublished,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Sarlavha majburiy' });
    }

    const finalSlug =
      slug && String(slug).trim() ? String(slug).trim() : makeSlug(String(title));

    const post = await prisma.blogPost.create({
      data: {
        title: String(title).trim(),
        slug: finalSlug,
        excerpt: String(excerpt || ''),
        content: String(content || ''),
        category: String(category || 'Tadbirlar'),
        image: image ? String(image).trim() : null,
        author: String(author || 'IT Center Jamoasi'),
        readTime: String(readTime || '4 daqiqa'),
        eventDate: eventDate ? String(eventDate).trim() : null,
        isFeatured: Boolean(isFeatured),
        isPublished: isPublished === undefined ? true : Boolean(isPublished),
      },
    });
    res.json(post);
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return res.status(409).json({ error: 'Bu slug allaqachon mavjud' });
    }
    res.status(500).json({ error: 'Maqola yaratişda xatolik', detail: error.message });
  }
});

// Admin: Update blog post
router.put('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    const {
      title,
      slug,
      excerpt,
      content,
      category,
      image,
      author,
      readTime,
      eventDate,
      isFeatured,
      isPublished,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Sarlavha majburiy' });
    }

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        title: String(title || '').trim(),
        slug: slug ? String(slug).trim() : undefined,
        excerpt: String(excerpt || ''),
        content: String(content || ''),
        category: String(category || 'Tadbirlar'),
        image: image !== undefined ? (image ? String(image).trim() : null) : undefined,
        author: String(author || 'IT Center Jamoasi'),
        readTime: String(readTime || '4 daqiqa'),
        eventDate: eventDate !== undefined ? (eventDate ? String(eventDate).trim() : null) : undefined,
        isFeatured: Boolean(isFeatured),
        isPublished: isPublished === undefined ? true : Boolean(isPublished),
      },
    });
    res.json(post);
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Maqola topilmadi' });
    if (error?.code === 'P2002') return res.status(409).json({ error: 'Bu slug allaqachon mavjud' });
    res.status(500).json({ error: 'Maqolani yangilaşda xatolik', detail: error.message });
  }
});

// Admin: Delete blog post
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    await prisma.blogPost.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ error: 'Maqola topilmadi' });
    res.status(500).json({ error: 'Maqolani öçirişda xatolik' });
  }
});

export default router;
