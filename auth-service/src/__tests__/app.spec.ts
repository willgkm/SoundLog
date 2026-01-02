jest.mock('../infra/http/routes/auth.routes', () => {
  const express = require('express');
  const router = express.Router();
  router.get('/mock', (_req: any, res: any) => res.json({ route: 'auth' }));
  return { authRoutes: router };
});

import request from 'supertest';
import { app } from '../app';

describe('Express app', () => {
  it('exposes health endpoint', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('mounts auth routes under /auth', async () => {
    const response = await request(app).get('/auth/mock');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ route: 'auth' });
  });
});
