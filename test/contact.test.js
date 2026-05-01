import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.js';

describe('POST /api/contact', () => {
  const validPayload = {
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'Hello',
    message: 'This is a test message.',
  };

  it('valid submission returns 201', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/contact',
      payload: validPayload,
    });

    expect(response.statusCode).toBe(201);
    const body = response.json();
    expect(body).toHaveProperty('id');
    expect(body.message).toBe('Received');
  });

  it('missing name returns 400', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/contact',
      payload: { email: 'john@example.com', subject: 'Hello', message: 'Test' },
    });

    expect(response.statusCode).toBe(400);
    const body = response.json();
    expect(body.error).toBe('Validation failed');
  });

  it('invalid email returns 400', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/contact',
      payload: { name: 'John', email: 'not-an-email', subject: 'Hello', message: 'Test' },
    });

    expect(response.statusCode).toBe(400);
    const body = response.json();
    expect(body.error).toBe('Validation failed');
    expect(body.details.some((d) => d.field === 'email')).toBe(true);
  });

  it('oversized message returns 400', async () => {
    const app = await buildApp();
    const longMessage = 'x'.repeat(2001);
    const response = await app.inject({
      method: 'POST',
      url: '/api/contact',
      payload: { name: 'John', email: 'john@example.com', subject: 'Hello', message: longMessage },
    });

    expect(response.statusCode).toBe(400);
    const body = response.json();
    expect(body.error).toBe('Validation failed');
  });
});
