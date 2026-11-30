import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/index';
import prisma from '../src/db';
import { escapeHtml, getJwtSecret, isAllowedImageUpload } from '../src/middleware/security';

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Security Middleware & Admin Auth Guards', () => {
  it('escapes HTML injection payloads safely', () => {
    const escaped = escapeHtml('<script>alert("xss")</script> & <b>bold</b>');
    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).toContain('&amp;');
    expect(escaped).toContain('&quot;xss&quot;');
  });

  it('validates allowed image upload extensions and MIME types strictly', () => {
    expect(isAllowedImageUpload('photo.jpg', 'image/jpeg')).toBe(true);
    expect(isAllowedImageUpload('logo.png', 'image/png')).toBe(true);
    expect(isAllowedImageUpload('banner.webp', 'image/webp')).toBe(true);
    expect(isAllowedImageUpload('evil.svg', 'image/svg+xml')).toBe(false);
    expect(isAllowedImageUpload('shell.php.jpg', 'application/x-php')).toBe(false);
    expect(isAllowedImageUpload('payload.exe', 'application/octet-stream')).toBe(false);
  });

  it('rejects unauthenticated requests to protected admin routes (401)', async () => {
    const endpoints = [
      '/api/admin/me',
      '/api/settings/admin',
      '/api/leads',
      '/api/blog/admin/all',
      '/api/jobs-portal/admin/stats',
    ];
    for (const ep of endpoints) {
      const res = await request(app).get(ep);
      expect(res.status).toBe(401);
    }
  });

  it('blocks TechJobs portal user JWT from IT Center admin routes (403)', async () => {
    const portalJwt = jwt.sign(
      { portalUserId: 999, role: 'developer', email: 'dev@test.uz' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );

    const protectedRoutes = [
      '/api/admin/me',
      '/api/settings/admin',
      '/api/leads',
      '/api/blog/admin/all',
      '/api/jobs-portal/admin/stats',
      '/api/jobs-portal/admin/vacancies',
    ];

    for (const ep of protectedRoutes) {
      const res = await request(app)
        .get(ep)
        .set('Authorization', `Bearer ${portalJwt}`);
      expect(res.status).toBe(403);
    }
  });

  it('rejects empty or invalid admin login credentials cleanly', async () => {
    const emptyRes = await request(app).post('/api/admin/login').send({});
    expect(emptyRes.status).toBe(400);

    const wrongRes = await request(app)
      .post('/api/admin/login')
      .send({ username: 'nonexistent_admin_xyz', password: 'wrong' });
    expect(wrongRes.status).toBe(401);
  });
});
