import request from 'supertest';
import app from '../src/index';
import prisma from '../src/db';

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Health, Readiness & Security Headers', () => {
  it('GET /api/health returns ok and security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('message', 'IT Park API is running');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('GET /api/ready verifies live DB connection', async () => {
    const res = await request(app).get('/api/ready');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ready', db: 'connected' });
  });

  it('returns 404 JSON for unknown /api routes', async () => {
    const res = await request(app).get('/api/does-not-exist-12345');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});
