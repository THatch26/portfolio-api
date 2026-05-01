import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.js';

describe('GET /api/health', () => {
  it('returns correct health shape', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body).toHaveProperty('status', 'ok');
    expect(body).toHaveProperty('uptime_seconds');
    expect(typeof body.uptime_seconds).toBe('number');
    expect(body).toHaveProperty('version', '1.0.0');
    expect(body).toHaveProperty('timestamp');
    expect(new Date(body.timestamp).getTime()).not.toBeNaN();
  });
});
