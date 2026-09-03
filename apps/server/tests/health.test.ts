import request from 'supertest';
import app from '../src/index';

describe('Health API', () => {
  it('should return status ok and a message', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('message', 'IT Park API is running');
  });
});
