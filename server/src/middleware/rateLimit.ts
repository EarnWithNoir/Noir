import type { FastifyInstance } from 'fastify';
import rateLimit from '@fastify/rate-limit';

export async function registerRateLimit(app: FastifyInstance): Promise<void> {
  await app.register(rateLimit, {
    global: true,
    max: 100, // 100 requests per minute globally
    timeWindow: '1 minute',
    keyGenerator: (request) => {
      // Use user ID if authenticated, otherwise IP
      const userId = (request as { user?: { id: string } }).user?.id;
      return userId || request.ip;
    },
    errorResponseBuilder: () => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please slow down.',
    }),
  });
}

// Stricter rate limit for signal uploads
export const signalUploadLimit = {
  max: 20, // 20 uploads per minute
  timeWindow: '1 minute',
};

// Auth endpoints rate limit
export const authLimit = {
  max: 10, // 10 auth attempts per minute
  timeWindow: '1 minute',
};
