import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.js';

describe('POST /api/admin/login', () => {
  it('correct password returns JWT', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { password: 'testpass' },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body).toHaveProperty('token');
    expect(typeof body.token).toBe('string');
  });

  it('wrong password returns 401', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { password: 'wrongpass' },
    });

    expect(response.statusCode).toBe(401);
  });
});

describe('GET /api/admin/contacts', () => {
  it('accessing with valid token returns 200', async () => {
    const app = await buildApp();

    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { password: 'testpass' },
    });
    const { token } = loginRes.json();

    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/contacts',
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.json())).toBe(true);
  });

  it('accessing without token returns 401', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/contacts',
    });

    expect(response.statusCode).toBe(401);
  });
});
