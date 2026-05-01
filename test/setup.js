import fs from 'node:fs';
import { beforeAll, afterAll } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.DB_PATH = './data/test-contacts.db';
process.env.JWT_SECRET = 'test-secret';
process.env.ADMIN_PASSWORD = 'testpass';
process.env.LOG_LEVEL = 'silent';
process.env.FRONTEND_ORIGIN = 'http://localhost:5173';

beforeAll(() => {
  try {
    fs.unlinkSync('./data/test-contacts.db');
  } catch {
    // file doesn't exist, that's fine
  }
});

afterAll(() => {
  try {
    fs.unlinkSync('./data/test-contacts.db');
  } catch {
    // cleanup
  }
});
