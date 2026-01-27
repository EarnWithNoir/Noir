import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { processSignals, validateSignal, type Signal } from '../services/signalProcessor.js';
import { signalUploadLimit } from '../middleware/rateLimit.js';

const signalSchema = z.object({
  type: z.enum(['browsing', 'shopping', 'usage']),
  category: z.string().min(1).max(50),
  timestamp: z.number().positive(),
  sessionId: z.string().min(1).max(100),
  metadata: z
    .object({
      duration: z.number().optional(),
      intent: z.enum(['browse', 'cart', 'checkout']).optional(),
    })
    .optional(),
});

const signalsRequestSchema = z.object({
  signals: z.array(signalSchema).min(1).max(100),
});

interface SignalsRequest {
  Body: { signals: Signal[] };
}

interface AuthenticatedRequest extends FastifyRequest {
  user: { id: string; wallet: string };
}

export async function signalsRoutes(app: FastifyInstance): Promise<void> {
  // Upload signals
  app.post<SignalsRequest>(
    '/',
    {
      config: {
        rateLimit: signalUploadLimit,
      },
      onRequest: [app.authenticate],
    },
    async (request: FastifyRequest<SignalsRequest>, reply: FastifyReply) => {
      const authRequest = request as AuthenticatedRequest;
      const userId = authRequest.user.id;

      try {
        const { signals } = signalsRequestSchema.parse(request.body);

        // Additional validation
        const validSignals = signals.filter(validateSignal);

        if (validSignals.length === 0) {
          return reply.status(400).send({
            error: 'No valid signals',
            message: 'All provided signals failed validation',
          });
        }

        // Process signals
        const result = processSignals(userId, validSignals);

        return reply.send({
          received: validSignals.length,
          processed: result,
          message: 'Signals processed successfully',
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return reply.status(400).send({
            error: 'Invalid signals',
            details: error.errors,
          });
        }
        throw error;
      }
    }
  );
}
