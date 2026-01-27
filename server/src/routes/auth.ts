import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { isAddress } from 'ethers';
import { getUserByWallet, createUser } from '../db/index.js';
import { authLimit } from '../middleware/rateLimit.js';

const walletSchema = z.object({
  walletAddress: z.string().refine((val) => isAddress(val), {
    message: 'Invalid Ethereum wallet address',
  }),
});

interface AuthRequest {
  Body: { walletAddress: string };
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  // Register a new user
  app.post<AuthRequest>(
    '/register',
    {
      config: {
        rateLimit: authLimit,
      },
    },
    async (request: FastifyRequest<AuthRequest>, reply: FastifyReply) => {
      try {
        const { walletAddress } = walletSchema.parse(request.body);
        const normalizedAddress = walletAddress.toLowerCase();

        // Check if user already exists
        let user = getUserByWallet(normalizedAddress);

        if (user) {
          // User exists, just generate new token
          const token = app.jwt.sign({ id: user.id, wallet: user.wallet_address });
          return reply.send({
            token,
            userId: user.id,
            message: 'Welcome back',
          });
        }

        // Create new user
        const userId = crypto.randomUUID();
        user = createUser(userId, normalizedAddress);

        const token = app.jwt.sign({ id: user.id, wallet: user.wallet_address });

        return reply.status(201).send({
          token,
          userId: user.id,
          message: 'Account created successfully',
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return reply.status(400).send({
            error: 'Invalid request',
            details: error.errors,
          });
        }
        throw error;
      }
    }
  );

  // Verify existing user and get new token
  app.post<AuthRequest>(
    '/verify',
    {
      config: {
        rateLimit: authLimit,
      },
    },
    async (request: FastifyRequest<AuthRequest>, reply: FastifyReply) => {
      try {
        const { walletAddress } = walletSchema.parse(request.body);
        const normalizedAddress = walletAddress.toLowerCase();

        const user = getUserByWallet(normalizedAddress);

        if (!user) {
          return reply.status(404).send({
            error: 'User not found',
            message: 'Please register first',
          });
        }

        const token = app.jwt.sign({ id: user.id, wallet: user.wallet_address });

        return reply.send({
          token,
          userId: user.id,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return reply.status(400).send({
            error: 'Invalid request',
            details: error.errors,
          });
        }
        throw error;
      }
    }
  );
}
