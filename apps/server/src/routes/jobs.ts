import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import prisma from '../db';
import { authenticateAdmin } from '../middleware/auth';
import { createRateLimiter, getDailySessionKey, getJwtSecret, isAllowedImageUpload } from '../middleware/security';

const router = Router();

const portalAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Juda köp uriniş. Biroz kutib qayta urining.',
});

const uploadsDir = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(__dirname, '../../public/uploads')
);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `portal-${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (isAllowedImageUpload(file.originalname || '', file.mimetype || '')) cb(null, true);
    else cb(new Error('Faqat xavfsiz rasm fayli yuklaş mumkin (JPG, PNG, WEBP, GIF)'));
  },
});

interface PortalJwtPayload {
  portalUserId: number;
  role: 'developer' | 'employer';
  email: string;
  loginDay?: string;
}

declare global {
  namespace Express {
    interface Request {
      portalUser?: PortalJwtPayload;
    }
  }
}

const authenticatePortalUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Kiriş talab qilinadi' });
    return;
  }
  try {
    const decoded = jwt.verify(
      token,
      getJwtSecret()
    ) as PortalJwtPayload;
    if (!decoded?.portalUserId) {
      res.status(401).json({ error: 'Notöğri token' });
      return;
    }
    if (
      process.env.NODE_ENV !== 'test' &&
      decoded.loginDay &&
      decoded.loginDay !== getDailySessionKey()
    ) {
      res.status(401).json({ error: 'Kunlik sessiya muddati tugagan. Qaytadan kiring.' });
      return;
    }
    req.portalUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Sessiya muddati tugagan' });
  }
};

function sanitizeUser(user: any) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

// ─── AUTH ───
router.post('/register', portalAuthLimiter, async (req: Request, res: Response) => {
  try {
    const { role, fullName, email, phone, password, companyName } = req.body;

    if (role !== 'developer' && role !== 'employer') {
      res.status(400).json({ error: 'Rolni tanlang: developer yoki employer' });
      return;
    }
    if (!fullName || !email || !password) {
      res.status(400).json({ error: 'Ism, email va parol majburiy' });
      return;
    }
    if (String(password).length < 6) {
      res.status(400).json({ error: 'Parol kamida 6 ta belgidan iborat bölişi kerak' });
      return;
    }

    const normEmail = String(email).trim().toLowerCase();
    const existing = await prisma.portalUser.findUnique({ where: { email: normEmail } });
    if (existing) {
      res.status(400).json({ error: 'Bu email bilan allaqaçon röyxatdan ötilgan' });
      return;
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const created = await prisma.portalUser.create({
      data: {
        email: normEmail,
        password: hashedPassword,
        role,
        fullName: String(fullName).trim(),
        phone: String(phone || '').trim(),
        ...(role === 'developer'
          ? {
              developerProfile: {
                create: {
                  title: 'IT Mutaxassis',
                  level: 'Junior',
                  format: 'Offline / Online',
                },
              },
            }
          : {
              employerProfile: {
                create: {
                  companyName: String(companyName || fullName).trim(),
                },
              },
            }),
      },
      include: {
        developerProfile: true,
        employerProfile: true,
      },
    });

    const token = jwt.sign(
      { portalUserId: created.id, role: created.role, email: created.email, loginDay: getDailySessionKey() },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    res.json({ token, user: sanitizeUser(created) });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Röyxatdan ötişda xatolik' });
  }
});

router.post('/login', portalAuthLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email va parolni kiriting' });
      return;
    }
    const normEmail = String(email).trim().toLowerCase();
    const user = await prisma.portalUser.findUnique({
      where: { email: normEmail },
      include: {
        developerProfile: true,
        employerProfile: true,
      },
    });
    if (!user) {
      res.status(401).json({ error: 'Email yoki parol notöğri' });
      return;
    }

    const valid = await bcrypt.compare(String(password), user.password);
    if (!valid) {
      res.status(401).json({ error: 'Email yoki parol notöğri' });
      return;
    }

    const token = jwt.sign(
      { portalUserId: user.id, role: user.role, email: user.email, loginDay: getDailySessionKey() },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    res.json({ token, user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ error: 'Tizimga kirişda xatolik' });
  }
});

router.get('/me', authenticatePortalUser, async (req: Request, res: Response) => {
  try {
    const user = await prisma.portalUser.findUnique({
      where: { id: req.portalUser!.portalUserId },
      include: {
        developerProfile: true,
        employerProfile: true,
      },
    });
    if (!user) {
      res.status(404).json({ error: 'Foydalanuvçi topilmadi' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ error: 'Profilni yuklaşda xatolik' });
  }
});

router.post('/upload', authenticatePortalUser, (req: Request, res: Response) => {
  upload.single('file')(req, res, (err: any) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Rasm yuklaşda xatolik' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'Fayl tanlanmadi' });
      return;
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// ─── PUBLIC MARKETPLACE ───
router.get('/vacancies', async (req: Request, res: Response) => {
  try {
    const vacancies = await prisma.jobVacancy.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      include: {
        employer: {
          include: {
            user: {
              select: {
                fullName: true,
                phone: true,
                email: true,
              },
            },
          },
        },
        _count: { select: { applications: true } },
      },
    });
    res.json(vacancies);
  } catch {
    res.status(500).json({ error: 'Vakansiyalarni yuklaşda xatolik' });
  }
});

router.get('/vacancies/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const vacancy = await prisma.jobVacancy.findUnique({
      where: { id },
      include: {
        employer: {
          include: {
            user: {
              select: {
                fullName: true,
                phone: true,
                email: true,
              },
            },
          },
        },
        _count: { select: { applications: true } },
      },
    });
    if (!vacancy) {
      res.status(404).json({ error: 'Vakansiya topilmadi' });
      return;
    }
    res.json(vacancy);
  } catch {
    res.status(500).json({ error: 'Vakansiyani yuklaşda xatolik' });
  }
});

router.get('/developers', async (req: Request, res: Response) => {
  try {
    const devs = await prisma.developerProfile.findMany({
      where: { isOpenToWork: true },
      orderBy: [{ isGraduate: 'desc' }, { updatedAt: 'desc' }],
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            phone: true,
            email: true,
          },
        },
      },
    });
    res.json(devs);
  } catch {
    res.status(500).json({ error: 'Mutaxassislarni yuklaşda xatolik' });
  }
});

router.get('/developers/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const dev = await prisma.developerProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            phone: true,
            email: true,
          },
        },
      },
    });
    if (!dev) {
      res.status(404).json({ error: 'Rezyume topilmadi' });
      return;
    }
    res.json(dev);
  } catch {
    res.status(500).json({ error: 'Rezyumeni yuklaşda xatolik' });
  }
});

// ─── DEVELOPER CABINET ───
router.put('/developer/profile', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'developer') {
    res.status(403).json({ error: 'Faqat dasturçi kabineti uçun' });
    return;
  }
  try {
    const {
      fullName,
      phone,
      avatar,
      title,
      level,
      format,
      city,
      expectedSalary,
      isGraduate,
      graduateCourse,
      bio,
      skills,
      experience,
      education,
      projects,
      languages,
      github,
      linkedin,
      telegram,
      portfolioUrl,
      isOpenToWork,
    } = req.body;

    const toJsonStr = (val: any) =>
      typeof val === 'string' ? val : JSON.stringify(val || []);

    const updatedUser = await prisma.portalUser.update({
      where: { id: req.portalUser!.portalUserId },
      data: {
        fullName: fullName ? String(fullName).trim() : undefined,
        phone: phone !== undefined ? String(phone).trim() : undefined,
        avatar: avatar !== undefined ? (avatar ? String(avatar).trim() : null) : undefined,
        developerProfile: {
          upsert: {
            create: {
              title: String(title || ''),
              level: String(level || 'Junior'),
              format: String(format || 'Offline / Online'),
              city: String(city || 'Termiz'),
              expectedSalary: String(expectedSalary || ''),
              isGraduate: Boolean(isGraduate),
              graduateCourse: String(graduateCourse || ''),
              bio: String(bio || ''),
              skills: toJsonStr(skills),
              experience: toJsonStr(experience),
              education: toJsonStr(education),
              projects: toJsonStr(projects),
              languages: toJsonStr(languages),
              github: String(github || ''),
              linkedin: String(linkedin || ''),
              telegram: String(telegram || ''),
              portfolioUrl: String(portfolioUrl || ''),
              isOpenToWork: isOpenToWork === undefined ? true : Boolean(isOpenToWork),
            },
            update: {
              title: String(title || ''),
              level: String(level || 'Junior'),
              format: String(format || 'Offline / Online'),
              city: String(city || 'Termiz'),
              expectedSalary: String(expectedSalary || ''),
              isGraduate: Boolean(isGraduate),
              graduateCourse: String(graduateCourse || ''),
              bio: String(bio || ''),
              skills: toJsonStr(skills),
              experience: toJsonStr(experience),
              education: toJsonStr(education),
              projects: toJsonStr(projects),
              languages: toJsonStr(languages),
              github: String(github || ''),
              linkedin: String(linkedin || ''),
              telegram: String(telegram || ''),
              portfolioUrl: String(portfolioUrl || ''),
              isOpenToWork: isOpenToWork === undefined ? true : Boolean(isOpenToWork),
            },
          },
        },
      },
      include: { developerProfile: true },
    });

    res.json({ user: sanitizeUser(updatedUser) });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Profilni saqlaşda xatolik' });
  }
});

router.post('/vacancies/:id/apply', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'developer') {
    res.status(403).json({ error: 'Vakansiyaga faqat nomzod (dasturçi) sifatida ariza topşiriş mumkin' });
    return;
  }
  const jobId = Number(req.params.id);
  if (Number.isNaN(jobId)) {
    res.status(400).json({ error: 'Notöğri vakansiya ID' });
    return;
  }
  try {
    const dev = await prisma.developerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    if (!dev) {
      res.status(400).json({ error: 'Avval rezyume profilingizni töldiring' });
      return;
    }
    const job = await prisma.jobVacancy.findUnique({ where: { id: jobId } });
    if (!job || !job.isActive) {
      res.status(404).json({ error: 'Vakansiya topilmadi yoki yopilgan' });
      return;
    }

    const existing = await prisma.jobApplication.findUnique({
      where: { jobId_developerId: { jobId, developerId: dev.id } },
    });
    if (existing) {
      res.status(400).json({ error: 'Siz uşbu vakansiyaga allaqaçon ariza topşirgansiz' });
      return;
    }

    const appRecord = await prisma.jobApplication.create({
      data: {
        jobId,
        developerId: dev.id,
        coverNote: String(req.body.coverNote || '').trim(),
      },
    });
    res.json(appRecord);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Ariza topşirişda xatolik' });
  }
});

router.get('/developer/applications', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'developer') {
    res.status(403).json({ error: 'Faqat dasturçi uçun' });
    return;
  }
  try {
    const dev = await prisma.developerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    if (!dev) {
      res.json([]);
      return;
    }
    const apps = await prisma.jobApplication.findMany({
      where: { developerId: dev.id },
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          include: {
            employer: {
              include: {
                user: {
                  select: {
                    fullName: true,
                    phone: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    res.json(apps);
  } catch {
    res.status(500).json({ error: 'Arizalarni yuklaşda xatolik' });
  }
});

// ─── EMPLOYER CABINET ───
router.put('/employer/profile', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi kabineti uçun' });
    return;
  }
  try {
    const {
      fullName,
      phone,
      companyName,
      industry,
      companySize,
      city,
      website,
      telegram,
      description,
      logo,
    } = req.body;

    const updatedUser = await prisma.portalUser.update({
      where: { id: req.portalUser!.portalUserId },
      data: {
        fullName: fullName ? String(fullName).trim() : undefined,
        phone: phone !== undefined ? String(phone).trim() : undefined,
        employerProfile: {
          upsert: {
            create: {
              companyName: String(companyName || fullName || 'Kompaniya'),
              industry: String(industry || 'IT & Texnologiya'),
              companySize: String(companySize || '10-50 xodim'),
              city: String(city || 'Termiz'),
              website: String(website || ''),
              telegram: String(telegram || ''),
              description: String(description || ''),
              logo: logo ? String(logo).trim() : null,
            },
            update: {
              companyName: String(companyName || fullName || 'Kompaniya'),
              industry: String(industry || 'IT & Texnologiya'),
              companySize: String(companySize || '10-50 xodim'),
              city: String(city || 'Termiz'),
              website: String(website || ''),
              telegram: String(telegram || ''),
              description: String(description || ''),
              logo: logo !== undefined ? (logo ? String(logo).trim() : null) : undefined,
            },
          },
        },
      },
      include: { employerProfile: true },
    });

    res.json({ user: sanitizeUser(updatedUser) });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Kompaniya profilini saqlaşda xatolik' });
  }
});

router.get('/employer/vacancies', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi uçun' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    if (!emp) {
      res.json([]);
      return;
    }
    const jobs = await prisma.jobVacancy.findMany({
      where: { employerId: emp.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { applications: true } },
      },
    });
    res.json(jobs);
  } catch {
    res.status(500).json({ error: 'Vakansiyalarni yuklaşda xatolik' });
  }
});

router.post('/employer/vacancies', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi vakansiya joylay oladi' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    if (!emp) {
      res.status(400).json({ error: 'Avval kompaniya profilini yarating' });
      return;
    }
    const {
      title,
      category,
      level,
      workFormat,
      city,
      salary,
      description,
      requirements,
      benefits,
      isActive,
    } = req.body;

    if (!title || !String(title).trim()) {
      res.status(400).json({ error: 'Vakansiya nomi majburiy' });
      return;
    }

    const toJsonStr = (val: any) =>
      typeof val === 'string' ? val : JSON.stringify(val || []);

    const job = await prisma.jobVacancy.create({
      data: {
        employerId: emp.id,
        title: String(title).trim(),
        category: String(category || 'Frontend'),
        level: String(level || 'Junior'),
        workFormat: String(workFormat || 'Offline'),
        city: String(city || emp.city || 'Termiz'),
        salary: String(salary || 'Kelişiladi'),
        description: String(description || ''),
        requirements: toJsonStr(requirements),
        benefits: toJsonStr(benefits),
        isActive: isActive === undefined ? true : Boolean(isActive),
      },
    });
    res.json(job);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Vakansiya yaratişda xatolik' });
  }
});

router.put('/employer/vacancies/:id', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi uçun' });
    return;
  }
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    const existing = await prisma.jobVacancy.findUnique({ where: { id } });
    if (!emp || !existing || existing.employerId !== emp.id) {
      res.status(404).json({ error: 'Vakansiya topilmadi' });
      return;
    }

    const {
      title,
      category,
      level,
      workFormat,
      city,
      salary,
      description,
      requirements,
      benefits,
      isActive,
    } = req.body;

    const toJsonStr = (val: any) =>
      typeof val === 'string' ? val : JSON.stringify(val || []);

    const updated = await prisma.jobVacancy.update({
      where: { id },
      data: {
        title: title !== undefined ? String(title).trim() : undefined,
        category: category !== undefined ? String(category) : undefined,
        level: level !== undefined ? String(level) : undefined,
        workFormat: workFormat !== undefined ? String(workFormat) : undefined,
        city: city !== undefined ? String(city) : undefined,
        salary: salary !== undefined ? String(salary) : undefined,
        description: description !== undefined ? String(description) : undefined,
        requirements: requirements !== undefined ? toJsonStr(requirements) : undefined,
        benefits: benefits !== undefined ? toJsonStr(benefits) : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Vakansiyani yangilaşda xatolik' });
  }
});

router.delete('/employer/vacancies/:id', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi uçun' });
    return;
  }
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    const existing = await prisma.jobVacancy.findUnique({ where: { id } });
    if (!emp || !existing || existing.employerId !== emp.id) {
      res.status(404).json({ error: 'Vakansiya topilmadi' });
      return;
    }
    await prisma.jobVacancy.delete({ where: { id } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Vakansiyani öçirişda xatolik' });
  }
});

router.get('/employer/applications', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi uçun' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    if (!emp) {
      res.json([]);
      return;
    }
    const apps = await prisma.jobApplication.findMany({
      where: { job: { employerId: emp.id } },
      orderBy: { createdAt: 'desc' },
      include: {
        job: true,
        developer: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                avatar: true,
              },
            },
          },
        },
      },
    });
    res.json(apps);
  } catch {
    res.status(500).json({ error: 'Nomzodlarni yuklaşda xatolik' });
  }
});

router.put('/employer/applications/:id/status', authenticatePortalUser, async (req: Request, res: Response) => {
  if (req.portalUser!.role !== 'employer') {
    res.status(403).json({ error: 'Faqat iş beruvçi uçun' });
    return;
  }
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({
      where: { userId: req.portalUser!.portalUserId },
    });
    const appRecord = await prisma.jobApplication.findUnique({
      where: { id },
      include: { job: true },
    });
    if (!emp || !appRecord || appRecord.job.employerId !== emp.id) {
      res.status(404).json({ error: 'Ariza topilmadi' });
      return;
    }
    const updatePayload: any = {
      status: String(req.body.status || 'Körib çiqilmoqda'),
    };
    if (req.body.employerNote !== undefined) {
      updatePayload.employerNote = String(req.body.employerNote || '').trim();
    }
    const updated = await prisma.jobApplication.update({
      where: { id },
      data: updatePayload,
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Holatni yangilaşda xatolik' });
  }
});

// ─── SUPER ADMIN (IT CENTER ADMIN) MANAGEMENT ───
const requireCenterAdmin = (req: Request, res: Response, next: NextFunction): void => {
  authenticateAdmin(req, res, () => {
    if ((req.user as any)?.portalUserId) {
      res.status(403).json({ error: 'Admin ruxsati talab qilinadi' });
      return;
    }
    next();
  });
};

const toJsonStr = (val: any, fallback = '[]') => {
  if (val === undefined || val === null) return fallback;
  return typeof val === 'string' ? val : JSON.stringify(val);
};

// Comprehensive Admin Statistics
router.get('/admin/stats', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const [
      vacanciesTotal,
      vacanciesActive,
      developersTotal,
      developersOpenToWork,
      developersGraduates,
      employersTotal,
      employersVerified,
      applicationsTotal,
      allVacancies,
      allApplications,
      recentApplications,
      recentVacancies,
    ] = await Promise.all([
      prisma.jobVacancy.count(),
      prisma.jobVacancy.count({ where: { isActive: true } }),
      prisma.developerProfile.count(),
      prisma.developerProfile.count({ where: { isOpenToWork: true } }),
      prisma.developerProfile.count({ where: { isGraduate: true } }),
      prisma.employerProfile.count(),
      prisma.employerProfile.count({ where: { isVerified: true } }),
      prisma.jobApplication.count(),
      prisma.jobVacancy.findMany({
        select: { category: true, level: true, workFormat: true, isActive: true },
      }),
      prisma.jobApplication.findMany({ select: { status: true } }),
      prisma.jobApplication.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          job: {
            include: {
              employer: { select: { companyName: true } },
            },
          },
          developer: {
            include: {
              user: { select: { fullName: true, phone: true, avatar: true } },
            },
          },
        },
      }),
      prisma.jobVacancy.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          employer: { select: { companyName: true, logo: true } },
          _count: { select: { applications: true } },
        },
      }),
    ]);

    const applicationsByStatus: Record<string, number> = {
      Yangi: 0,
      "Ko'rib chiqilmoqda": 0,
      'Suhbatga taklif': 0,
      'Qabul qilindi': 0,
      'Rad etildi': 0,
    };
    allApplications.forEach((a) => {
      applicationsByStatus[a.status] = (applicationsByStatus[a.status] || 0) + 1;
    });

    const byCategory: Record<string, number> = {};
    const byLevel: Record<string, number> = {};
    const byFormat: Record<string, number> = {};
    allVacancies.forEach((v) => {
      byCategory[v.category] = (byCategory[v.category] || 0) + 1;
      byLevel[v.level] = (byLevel[v.level] || 0) + 1;
      byFormat[v.workFormat] = (byFormat[v.workFormat] || 0) + 1;
    });

    res.json({
      vacanciesTotal,
      vacanciesActive,
      vacanciesInactive: Math.max(0, vacanciesTotal - vacanciesActive),
      developersTotal,
      developersOpenToWork,
      developersGraduates,
      employersTotal,
      employersVerified,
      applicationsTotal,
      applicationsByStatus,
      byCategory,
      byLevel,
      byFormat,
      recentApplications,
      recentVacancies,
    });
  } catch {
    res.status(500).json({ error: 'Statistikani yuklaşda xatolik' });
  }
});

// Admin: All Vacancies CRUD
router.get('/admin/vacancies', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const vacancies = await prisma.jobVacancy.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        employer: {
          include: {
            user: { select: { id: true, fullName: true, phone: true, email: true } },
          },
        },
        _count: { select: { applications: true } },
      },
    });
    res.json(vacancies);
  } catch {
    res.status(500).json({ error: 'Vakansiyalarni yuklaşda xatolik' });
  }
});

router.post('/admin/vacancies', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const {
      employerId,
      title,
      category,
      level,
      workFormat,
      city,
      salary,
      description,
      requirements,
      benefits,
      isActive,
    } = req.body;

    if (!employerId || !title) {
      res.status(400).json({ error: 'Kompaniya va lavozim nomi kiritilişi şart' });
      return;
    }

    const vacancy = await prisma.jobVacancy.create({
      data: {
        employerId: Number(employerId),
        title: String(title).trim(),
        category: String(category || 'Frontend'),
        level: String(level || 'Junior'),
        workFormat: String(workFormat || 'Offline'),
        city: String(city || 'Termiz'),
        salary: String(salary || 'Kelişiladi'),
        description: String(description || ''),
        requirements: toJsonStr(requirements),
        benefits: toJsonStr(benefits),
        isActive: isActive === undefined ? true : Boolean(isActive),
      },
      include: {
        employer: true,
        _count: { select: { applications: true } },
      },
    });
    res.status(201).json(vacancy);
  } catch {
    res.status(500).json({ error: 'Vakansiya yaratişda xatolik' });
  }
});

router.put('/admin/vacancies/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const {
      employerId,
      title,
      category,
      level,
      workFormat,
      city,
      salary,
      description,
      requirements,
      benefits,
      isActive,
    } = req.body;

    const updated = await prisma.jobVacancy.update({
      where: { id },
      data: {
        employerId: employerId ? Number(employerId) : undefined,
        title: title !== undefined ? String(title).trim() : undefined,
        category: category !== undefined ? String(category) : undefined,
        level: level !== undefined ? String(level) : undefined,
        workFormat: workFormat !== undefined ? String(workFormat) : undefined,
        city: city !== undefined ? String(city) : undefined,
        salary: salary !== undefined ? String(salary) : undefined,
        description: description !== undefined ? String(description) : undefined,
        requirements: requirements !== undefined ? toJsonStr(requirements) : undefined,
        benefits: benefits !== undefined ? toJsonStr(benefits) : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
      include: {
        employer: true,
        _count: { select: { applications: true } },
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Vakansiyani yangilaşda xatolik' });
  }
});

router.delete('/admin/vacancies/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    await prisma.jobVacancy.delete({ where: { id } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Vakansiyani öçirişda xatolik' });
  }
});

// Admin: All Developers CRUD
router.get('/admin/developers', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const devs = await prisma.developerProfile.findMany({
      orderBy: [{ isGraduate: 'desc' }, { updatedAt: 'desc' }],
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
            createdAt: true,
          },
        },
        _count: { select: { applications: true } },
      },
    });
    res.json(devs);
  } catch {
    res.status(500).json({ error: 'Dasturçilarni yuklaşda xatolik' });
  }
});

router.post('/admin/developers', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const {
      email,
      password,
      fullName,
      phone,
      avatar,
      title,
      level,
      format,
      city,
      expectedSalary,
      isGraduate,
      graduateCourse,
      bio,
      skills,
      languages,
      github,
      linkedin,
      telegram,
      portfolioUrl,
      isOpenToWork,
    } = req.body;

    if (!email || !password || !fullName) {
      res.status(400).json({ error: 'F.I.Sh., email va parol kiritilişi şart' });
      return;
    }

    const normEmail = String(email).trim().toLowerCase();
    const existing = await prisma.portalUser.findUnique({ where: { email: normEmail } });
    if (existing) {
      res.status(409).json({ error: 'Bu email bilan foydalanuvçi mavjud' });
      return;
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const created = await prisma.portalUser.create({
      data: {
        email: normEmail,
        password: hashedPassword,
        role: 'developer',
        fullName: String(fullName).trim(),
        phone: String(phone || '').trim(),
        avatar: avatar ? String(avatar).trim() : null,
        developerProfile: {
          create: {
            title: String(title || 'Frontend Developer'),
            level: String(level || 'Junior'),
            format: String(format || 'Offline / Online'),
            city: String(city || 'Termiz'),
            expectedSalary: String(expectedSalary || ''),
            isGraduate: Boolean(isGraduate),
            graduateCourse: String(graduateCourse || ''),
            bio: String(bio || ''),
            skills: toJsonStr(skills),
            languages: toJsonStr(languages),
            github: String(github || ''),
            linkedin: String(linkedin || ''),
            telegram: String(telegram || ''),
            portfolioUrl: String(portfolioUrl || ''),
            isOpenToWork: isOpenToWork === undefined ? true : Boolean(isOpenToWork),
          },
        },
      },
      include: {
        developerProfile: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, phone: true, avatar: true, createdAt: true },
            },
            _count: { select: { applications: true } },
          },
        },
      },
    });
    res.status(201).json(created.developerProfile);
  } catch {
    res.status(500).json({ error: 'Dasturçi yaratişda xatolik' });
  }
});

router.put('/admin/developers/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const dev = await prisma.developerProfile.findUnique({ where: { id } });
    if (!dev) {
      res.status(404).json({ error: 'Dasturçi topilmadi' });
      return;
    }
    const {
      fullName,
      phone,
      avatar,
      title,
      level,
      format,
      city,
      expectedSalary,
      isGraduate,
      graduateCourse,
      bio,
      skills,
      languages,
      experience,
      education,
      projects,
      github,
      linkedin,
      telegram,
      portfolioUrl,
      isOpenToWork,
    } = req.body;

    await prisma.portalUser.update({
      where: { id: dev.userId },
      data: {
        fullName: fullName !== undefined ? String(fullName).trim() : undefined,
        phone: phone !== undefined ? String(phone).trim() : undefined,
        avatar: avatar !== undefined ? (avatar ? String(avatar).trim() : null) : undefined,
      },
    });

    const updated = await prisma.developerProfile.update({
      where: { id },
      data: {
        title: title !== undefined ? String(title) : undefined,
        level: level !== undefined ? String(level) : undefined,
        format: format !== undefined ? String(format) : undefined,
        city: city !== undefined ? String(city) : undefined,
        expectedSalary: expectedSalary !== undefined ? String(expectedSalary) : undefined,
        isGraduate: isGraduate !== undefined ? Boolean(isGraduate) : undefined,
        graduateCourse: graduateCourse !== undefined ? String(graduateCourse) : undefined,
        bio: bio !== undefined ? String(bio) : undefined,
        skills: skills !== undefined ? toJsonStr(skills) : undefined,
        languages: languages !== undefined ? toJsonStr(languages) : undefined,
        experience: experience !== undefined ? toJsonStr(experience) : undefined,
        education: education !== undefined ? toJsonStr(education) : undefined,
        projects: projects !== undefined ? toJsonStr(projects) : undefined,
        github: github !== undefined ? String(github) : undefined,
        linkedin: linkedin !== undefined ? String(linkedin) : undefined,
        telegram: telegram !== undefined ? String(telegram) : undefined,
        portfolioUrl: portfolioUrl !== undefined ? String(portfolioUrl) : undefined,
        isOpenToWork: isOpenToWork !== undefined ? Boolean(isOpenToWork) : undefined,
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true, avatar: true, createdAt: true },
        },
        _count: { select: { applications: true } },
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Dasturçi profilini yangilaşda xatolik' });
  }
});

router.delete('/admin/developers/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const dev = await prisma.developerProfile.findUnique({ where: { id } });
    if (!dev) {
      res.status(404).json({ error: 'Dasturçi topilmadi' });
      return;
    }
    await prisma.portalUser.delete({ where: { id: dev.userId } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Dasturçini öçirişda xatolik' });
  }
});

// Admin: All Employers CRUD
router.get('/admin/employers', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const employers = await prisma.employerProfile.findMany({
      orderBy: [{ isVerified: 'desc' }, { updatedAt: 'desc' }],
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
            createdAt: true,
          },
        },
        _count: { select: { jobs: true } },
      },
    });
    res.json(employers);
  } catch {
    res.status(500).json({ error: 'Iş beruvçilarni yuklaşda xatolik' });
  }
});

router.post('/admin/employers', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const {
      email,
      password,
      fullName,
      phone,
      companyName,
      industry,
      companySize,
      city,
      website,
      telegram,
      description,
      logo,
      isVerified,
    } = req.body;

    if (!email || !password || !companyName) {
      res.status(400).json({ error: 'Kompaniya nomi, email va parol kiritilişi şart' });
      return;
    }

    const normEmail = String(email).trim().toLowerCase();
    const existing = await prisma.portalUser.findUnique({ where: { email: normEmail } });
    if (existing) {
      res.status(409).json({ error: 'Bu email bilan foydalanuvçi mavjud' });
      return;
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const created = await prisma.portalUser.create({
      data: {
        email: normEmail,
        password: hashedPassword,
        role: 'employer',
        fullName: String(fullName || companyName).trim(),
        phone: String(phone || '').trim(),
        employerProfile: {
          create: {
            companyName: String(companyName).trim(),
            industry: String(industry || 'IT & Texnologiya'),
            companySize: String(companySize || '10-50 xodim'),
            city: String(city || 'Termiz'),
            website: String(website || ''),
            telegram: String(telegram || ''),
            description: String(description || ''),
            logo: logo ? String(logo).trim() : null,
            isVerified: isVerified === undefined ? true : Boolean(isVerified),
          },
        },
      },
      include: {
        employerProfile: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, phone: true, avatar: true, createdAt: true },
            },
            _count: { select: { jobs: true } },
          },
        },
      },
    });
    res.status(201).json(created.employerProfile);
  } catch {
    res.status(500).json({ error: 'Iş beruvçi yaratişda xatolik' });
  }
});

router.put('/admin/employers/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({ where: { id } });
    if (!emp) {
      res.status(404).json({ error: 'Iş beruvçi topilmadi' });
      return;
    }
    const {
      fullName,
      phone,
      companyName,
      industry,
      companySize,
      city,
      website,
      telegram,
      description,
      logo,
      isVerified,
    } = req.body;

    await prisma.portalUser.update({
      where: { id: emp.userId },
      data: {
        fullName: fullName !== undefined ? String(fullName).trim() : undefined,
        phone: phone !== undefined ? String(phone).trim() : undefined,
      },
    });

    const updated = await prisma.employerProfile.update({
      where: { id },
      data: {
        companyName: companyName !== undefined ? String(companyName).trim() : undefined,
        industry: industry !== undefined ? String(industry) : undefined,
        companySize: companySize !== undefined ? String(companySize) : undefined,
        city: city !== undefined ? String(city) : undefined,
        website: website !== undefined ? String(website) : undefined,
        telegram: telegram !== undefined ? String(telegram) : undefined,
        description: description !== undefined ? String(description) : undefined,
        logo: logo !== undefined ? (logo ? String(logo).trim() : null) : undefined,
        isVerified: isVerified !== undefined ? Boolean(isVerified) : undefined,
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true, avatar: true, createdAt: true },
        },
        _count: { select: { jobs: true } },
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Kompaniya profilini yangilaşda xatolik' });
  }
});

router.delete('/admin/employers/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const emp = await prisma.employerProfile.findUnique({ where: { id } });
    if (!emp) {
      res.status(404).json({ error: 'Iş beruvçi topilmadi' });
      return;
    }
    await prisma.portalUser.delete({ where: { id: emp.userId } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Iş beruvçini öçirişda xatolik' });
  }
});

// Admin: All Applications CRUD
router.get('/admin/applications', requireCenterAdmin, async (req: Request, res: Response) => {
  try {
    const apps = await prisma.jobApplication.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          include: {
            employer: {
              include: {
                user: { select: { fullName: true, phone: true, email: true } },
              },
            },
          },
        },
        developer: {
          include: {
            user: {
              select: { id: true, fullName: true, phone: true, email: true, avatar: true },
            },
          },
        },
      },
    });
    res.json(apps);
  } catch {
    res.status(500).json({ error: 'Arizalarni yuklaşda xatolik' });
  }
});

router.put('/admin/applications/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    const updatePayload: any = {};
    if (req.body.status !== undefined) {
      updatePayload.status = String(req.body.status);
    }
    if (req.body.employerNote !== undefined) {
      updatePayload.employerNote = String(req.body.employerNote || '').trim();
    }
    const updated = await prisma.jobApplication.update({
      where: { id },
      data: updatePayload,
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Arizani yangilaşda xatolik' });
  }
});

router.delete('/admin/applications/:id', requireCenterAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Notöğri ID' });
    return;
  }
  try {
    await prisma.jobApplication.delete({ where: { id } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Arizani öçirişda xatolik' });
  }
});

export default router;
