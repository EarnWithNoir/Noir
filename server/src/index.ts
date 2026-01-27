import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { initializeDb } from './db/index.js';
import { registerRateLimit } from './middleware/rateLimit.js';
import { authRoutes } from './routes/auth.js';
import { signalsRoutes } from './routes/signals.js';
import { rewardsRoutes } from './routes/rewards.js';

const JWT_SECRET = process.env.JWT_SECRET || 'noir-dev-secret-change-in-production';
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Extend Fastify types
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { id: string; wallet: string };
    user: { id: string; wallet: string };
  }
}

async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport:
        process.env.NODE_ENV === 'development'
          ? {
              target: 'pino-pretty',
              options: { colorize: true },
            }
          : undefined,
    },
  });

  // Register CORS
  await app.register(cors, {
    origin: true, // Allow all origins in development
    credentials: true,
  });

  // Register JWT
  await app.register(jwt, {
    secret: JWT_SECRET,
    sign: {
      expiresIn: '7d',
    },
  });

  // Authentication decorator
  app.decorate('authenticate', async function (request, reply) {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or missing token' });
    }
  });

  // Register rate limiting
  await registerRateLimit(app);

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Register routes
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(signalsRoutes, { prefix: '/api/signals' });
  await app.register(rewardsRoutes, { prefix: '/api/rewards' });

  // Stats endpoint (mounted at /api/stats for convenience)
  app.get(
    '/api/stats',
    { onRequest: [(app as unknown as { authenticate: (r: unknown, p: unknown) => Promise<void> }).authenticate] },
    async (request, reply) => {
      const user = (request as unknown as { user: { id: string } }).user;
      const { getTotalContributions } = await import('./db/index.js');
      const { calculateRewards } = await import('./services/rewardEngine.js');

      const stats = getTotalContributions(user.id);
      const rewards = calculateRewards(user.id);

      return reply.send({
        browsingCount: stats.browsingCount,
        shoppingCount: stats.shoppingCount,
        usageMinutes: stats.usageMinutes,
        contributionScore: rewards.contributionScore,
      });
    }
  );

  return app;
}

async function start() {
  try {
    // Initialize database
    await initializeDb();

    // Build and start server
    const app = await buildApp();

    await app.listen({ port: PORT, host: HOST });

    console.log(`
╔════════════════════════════════════════════╗
║           Noir Backend Server              ║
╠════════════════════════════════════════════╣
║  Status:  Running                          ║
║  Port:    ${PORT}                             ║
║  Health:  http://localhost:${PORT}/health      ║
╚════════════════════════════════════════════╝
    `);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
