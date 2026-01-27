import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { calculateRewards } from '../services/rewardEngine.js';
import { getTotalContributions, getUserRewards } from '../db/index.js';

interface AuthenticatedRequest extends FastifyRequest {
  user: { id: string; wallet: string };
}

export async function rewardsRoutes(app: FastifyInstance): Promise<void> {
  // Get rewards summary
  app.get(
    '/',
    {
      onRequest: [app.authenticate],
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const authRequest = request as AuthenticatedRequest;
      const userId = authRequest.user.id;

      const rewards = calculateRewards(userId);

      return reply.send(rewards);
    }
  );

  // Get rewards history
  app.get(
    '/history',
    {
      onRequest: [app.authenticate],
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const authRequest = request as AuthenticatedRequest;
      const userId = authRequest.user.id;

      const rewards = getUserRewards(userId);

      return reply.send({
        rewards,
        total: rewards.length,
      });
    }
  );

  // Get contribution stats
  app.get(
    '/stats',
    {
      onRequest: [app.authenticate],
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const authRequest = request as AuthenticatedRequest;
      const userId = authRequest.user.id;

      const stats = getTotalContributions(userId);
      const rewardCalc = calculateRewards(userId);

      return reply.send({
        ...stats,
        contributionScore: rewardCalc.contributionScore,
      });
    }
  );
}
