import { describe, it, expect, vi } from 'vitest';

const { mockFetchRepoData, mockFetchReadme } = vi.hoisted(() => ({
  mockFetchRepoData: vi.fn().mockResolvedValue({
    stars: 5,
    forks: 2,
    open_issues: 0,
    last_commit_at: '2026-04-30T12:00:00Z',
    last_commit_message: null,
    language: 'JavaScript',
    topics: ['cli', 'env'],
  }),
  mockFetchReadme: vi.fn().mockResolvedValue('# Hello World'),
}));

vi.mock('../src/github.js', () => ({
  fetchRepoData: mockFetchRepoData,
  fetchReadme: mockFetchReadme,
}));

import { buildApp } from '../src/app.js';

const fakeRepoData = {
  stars: 5,
  forks: 2,
  open_issues: 0,
  last_commit_at: '2026-04-30T12:00:00Z',
  last_commit_message: null,
  language: 'JavaScript',
  topics: ['cli', 'env'],
};

describe('GET /api/profile', () => {
  it('returns profile with name and role', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/profile',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.name).toBe('Tyler Hatch');
    expect(body.role).toBe('Full Stack Developer');
  });
});

describe('GET /api/skills', () => {
  it('returns skills grouped by category', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/skills',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body).toHaveProperty('frontend');
    expect(body).toHaveProperty('backend');
    expect(body).toHaveProperty('devops');
    expect(Array.isArray(body.frontend)).toBe(true);
    expect(body.frontend.length).toBeGreaterThan(0);
  });
});

describe('GET /api/timeline', () => {
  it('returns timeline array', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/timeline',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('id');
    expect(body[0]).toHaveProperty('type');
    expect(body[0]).toHaveProperty('title');
    expect(body[0]).toHaveProperty('company');
  });
});

describe('GET /api/projects', () => {
  it('returns projects array with slug and name', async () => {
    mockFetchRepoData.mockResolvedValue(fakeRepoData);

    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/projects',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('slug');
    expect(body[0]).toHaveProperty('name');
    expect(body[0]).toHaveProperty('stats');
    expect(body[0].stats.stars).toBe(5);
  });
});

describe('GET /api/projects/:slug', () => {
  it('returns project detail with stats and readme', async () => {
    mockFetchRepoData.mockResolvedValue(fakeRepoData);
    mockFetchReadme.mockResolvedValue('# Hello World');

    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/projects/env-diff',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.slug).toBe('env-diff');
    expect(body.stats.stars).toBe(5);
    expect(body.readme_html).toContain('<h1>');
  });

  it('returns 404 for unknown slug', async () => {
    mockFetchRepoData.mockResolvedValue(fakeRepoData);

    const app = await buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/api/projects/nonexistent',
    });

    expect(response.statusCode).toBe(404);
  });
});
