const startTime = Date.now();

export default async function healthRoutes(fastify) {
  fastify.get('/api/health', async () => {
    return {
      status: 'ok',
      uptime_seconds: Math.floor((Date.now() - startTime) / 1000),
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  });
}
