import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';

export default async function adminRoutes(fastify) {
  fastify.post('/api/admin/login', async (request, reply) => {
    const { password } = request.body || {};

    if (!password) {
      return reply.code(401).send({ error: 'Password required' });
    }

    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      return reply.code(500).send({ error: 'Admin password not configured' });
    }

    const bufPassword = Buffer.from(password);
    const bufAdmin = Buffer.from(adminPassword);

    if (
      bufPassword.length !== bufAdmin.length ||
      !crypto.timingSafeEqual(bufPassword, bufAdmin)
    ) {
      return reply.code(401).send({ error: 'Invalid password' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return reply.code(500).send({ error: 'JWT secret not configured' });
    }

    const token = jwt.sign({ role: 'admin' }, secret, { expiresIn: '8h' });

    return { token };
  });

  fastify.get('/api/admin/contacts', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({ error: 'Missing or invalid token' });
    }

    const token = authHeader.slice(7);
    const secret = process.env.JWT_SECRET;

    try {
      jwt.verify(token, secret);
    } catch {
      return reply.code(401).send({ error: 'Invalid or expired token' });
    }

    const db = getDb();
    const contacts = db
      .prepare('SELECT * FROM contacts ORDER BY created_at DESC')
      .all();

    return contacts;
  });
}
