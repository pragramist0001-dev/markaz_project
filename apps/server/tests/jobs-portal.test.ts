import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/index';
import prisma from '../src/db';
import { getJwtSecret } from '../src/middleware/security';

const ts = Date.now();
const devEmail = `jest_dev_${ts}@test.uz`;
const empEmail = `jest_emp_${ts}@test.uz`;

let adminToken: string;

beforeAll(async () => {
  const admin = await prisma.admin.findFirst();
  const payload = admin
    ? { id: admin.id, username: admin.username }
    : { id: 1, username: 'admin' };
  adminToken = jwt.sign(payload, getJwtSecret(), { expiresIn: '1h' });
});

afterAll(async () => {
  await prisma.portalUser.deleteMany({
    where: { email: { in: [devEmail, empEmail] } },
  });
  await prisma.$disconnect();
});

describe('TechJobs Portal End-to-End & Admin Management', () => {
  it('enforces password validation and duplicate email rejection', async () => {
    const shortPass = await request(app).post('/api/jobs-portal/register').send({
      role: 'developer',
      fullName: 'Short Pass',
      email: `short_${ts}@test.uz`,
      password: '123',
    });
    expect(shortPass.status).toBe(400);
  });

  it('completes full Developer <-> Employer <-> Admin hiring lifecycle', async () => {
    // 1. Register developer
    const devReg = await request(app).post('/api/jobs-portal/register').send({
      role: 'developer',
      fullName: 'Jest Dev User',
      email: devEmail,
      phone: '+998 90 100 20 30',
      password: 'Password123!',
    });
    expect(devReg.status).toBe(200);
    const devToken = devReg.body.token;
    expect(devToken).toBeDefined();
    expect(devReg.body.user.password).toBeUndefined();

    // 2. Duplicate email check
    const dupReg = await request(app).post('/api/jobs-portal/register').send({
      role: 'developer',
      fullName: 'Dup User',
      email: devEmail,
      password: 'Password123!',
    });
    expect(dupReg.status).toBe(400);

    // 3. Register employer
    const empReg = await request(app).post('/api/jobs-portal/register').send({
      role: 'employer',
      fullName: 'Jest HR',
      companyName: 'Jest Tech LLC',
      email: empEmail,
      phone: '+998 90 500 60 70',
      password: 'Password123!',
    });
    expect(empReg.status).toBe(200);
    const empToken = empReg.body.token;

    // 4. Employer posts vacancy
    const vacRes = await request(app)
      .post('/api/jobs-portal/employer/vacancies')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        title: 'Jest TypeScript Developer',
        category: 'Full-Stack',
        level: 'Middle',
        workFormat: 'Hybrid',
        city: 'Termiz',
        salary: '8 000 000 so\'m',
        description: 'Build reliable software',
        requirements: ['TypeScript', 'Node.js'],
        benefits: ['Remote option'],
        isActive: true,
      });
    expect(vacRes.status).toBe(200);
    const vacId = vacRes.body.id;

    // 5. Developer applies & duplicate apply is prevented
    const applyRes = await request(app)
      .post(`/api/jobs-portal/vacancies/${vacId}/apply`)
      .set('Authorization', `Bearer ${devToken}`)
      .send({ coverNote: 'Tayyorman!' });
    expect(applyRes.status).toBe(200);
    const appId = applyRes.body.id;

    const dupApply = await request(app)
      .post(`/api/jobs-portal/vacancies/${vacId}/apply`)
      .set('Authorization', `Bearer ${devToken}`)
      .send({ coverNote: 'Ikkinchi marta' });
    expect(dupApply.status).toBe(400);

    // 6. Employer updates status + employerNote
    const statusRes = await request(app)
      .put(`/api/jobs-portal/employer/applications/${appId}/status`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        status: 'Suhbatga taklif',
        employerNote: 'Ertaga soat 14:00 da uchrashamiz',
      });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.employerNote).toBe('Ertaga soat 14:00 da uchrashamiz');

    // 7. Developer reads applications and sees updated note & employer contacts
    const devAppsRes = await request(app)
      .get('/api/jobs-portal/developer/applications')
      .set('Authorization', `Bearer ${devToken}`);
    expect(devAppsRes.status).toBe(200);
    const targetApp = devAppsRes.body.find((a: any) => a.id === appId);
    expect(targetApp).toBeDefined();
    expect(targetApp.status).toBe('Suhbatga taklif');
    expect(targetApp.employerNote).toBe('Ertaga soat 14:00 da uchrashamiz');
    expect(targetApp.job.employer.user.phone).toBe('+998 90 500 60 70');

    // 8. Admin can inspect stats & all entities
    const adminStats = await request(app)
      .get('/api/jobs-portal/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminStats.status).toBe(200);
    expect(typeof adminStats.body.vacanciesTotal).toBe('number');
    expect(typeof adminStats.body.applicationsTotal).toBe('number');
  });
});
