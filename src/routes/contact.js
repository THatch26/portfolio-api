import { z } from 'zod';
import { getDb } from '../db.js';

const ContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().regex(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    'Invalid email format'
  ),
  subject: z.string().min(1, 'Subject is required'),
  message: z.string().max(2000, 'Message must be 2000 characters or less').min(1, 'Message is required'),
});

export default async function contactRoutes(fastify) {
  fastify.post(
    '/api/contact',
    {
      config: {
        rateLimit: {
          max: 5,
          timeWindow: '1 minute',
        },
      },
    },
    async (request, reply) => {
      const parsed = ContactSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        });
      }

      const { name, email, subject, message } = parsed.data;
      const db = getDb();
      const stmt = db.prepare(
        'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)'
      );
      const result = stmt.run(name, email, subject, message);

      const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embeds: [
                {
                  title: `New Contact: ${subject}`,
                  color: 5814783,
                  fields: [
                    { name: 'Name', value: name, inline: true },
                    { name: 'Email', value: email, inline: true },
                    { name: 'Message', value: message },
                  ],
                  timestamp: new Date().toISOString(),
                },
              ],
            }),
          });
        } catch {
          // Discord webhook failure is non-critical
        }
      }

      return reply.code(201).send({
        id: Number(result.lastInsertRowid),
        message: 'Received',
      });
    }
  );
}
