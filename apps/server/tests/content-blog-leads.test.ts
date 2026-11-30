import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/index';
import prisma from '../src/db';
import { getJwtSecret } from '../src/middleware/security';

let adminToken: string;
const createdCourseIds: number[] = [];
const createdBlogIds: number[] = [];
const createdLeadIds: number[] = [];

beforeAll(async () => {
  const admin = await prisma.admin.findFirst();
  const payload = admin
    ? { id: admin.id, username: admin.username }
    : { id: 1, username: 'admin' };
  adminToken = jwt.sign(payload, getJwtSecret(), { expiresIn: '1h' });
});

afterAll(async () => {
  if (createdCourseIds.length > 0) {
    await prisma.course.deleteMany({ where: { id: { in: createdCourseIds } } });
  }
  if (createdBlogIds.length > 0) {
    await prisma.blogPost.deleteMany({ where: { id: { in: createdBlogIds } } });
  }
  if (createdLeadIds.length > 0) {
    await prisma.lead.deleteMany({ where: { id: { in: createdLeadIds } } });
  }
  await prisma.$disconnect();
});

describe('Courses, Blog & Leads APIs', () => {
  it('performs full Course CRUD and rejects invalid IDs properly', async () => {
    const badGet = await request(app).get('/api/courses/abc');
    expect(badGet.status).toBe(400);

    const badPut = await request(app)
      .put('/api/courses/9999999')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Ghost' });
    expect(badPut.status).toBe(404);

    const createRes = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Jest QA Automation',
        duration: '4 oy',
        price: '700 000 so\'m',
        format: 'Online',
      });
    expect(createRes.status).toBe(200);
    expect(createRes.body.id).toBeDefined();
    createdCourseIds.push(createRes.body.id);

    const updateRes = await request(app)
      .put(`/api/courses/${createRes.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Jest QA Pro', duration: '5 oy', price: '800 000 so\'m' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.name).toBe('Jest QA Pro');

    const delRes = await request(app)
      .delete(`/api/courses/${createRes.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it('creates BlogPost and increments views atomically', async () => {
    const createRes = await request(app)
      .post('/api/blog')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Jest Hackathon Event',
        category: 'Tadbirlar',
        content: 'Detailed test post content',
        isPublished: true,
      });
    expect(createRes.status).toBe(200);
    const postId = createRes.body.id;
    createdBlogIds.push(postId);

    const view1 = await request(app).post(`/api/blog/${postId}/view`);
    expect(view1.status).toBe(200);
    expect(view1.body.views).toBe(1);

    const view2 = await request(app).post(`/api/blog/${postId}/view`);
    expect(view2.status).toBe(200);
    expect(view2.body.views).toBe(2);
  });

  it('validates Lead payload and supports admin status workflow', async () => {
    const invalid = await request(app).post('/api/leads').send({ name: '' });
    expect(invalid.status).toBe(400);

    const createRes = await request(app).post('/api/leads').send({
      name: 'Jest Tester',
      phone: '+998901234567',
      course: 'Backend',
    });
    expect(createRes.status).toBe(200);
    expect(createRes.body.success).toBe(true);
    const leadId = createRes.body.lead.id;
    createdLeadIds.push(leadId);

    const updateRes = await request(app)
      .put(`/api/leads/${leadId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: "Ko'rildi" });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.status).toBe("Ko'rildi");
  });
});
