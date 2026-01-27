import {
  getWeeklyContributions,
  getTotalEarned,
  getPendingRewards,
  createReward,
  type Contribution,
} from '../db/index.js';

const BASE_WEEKLY_RATE = 12.80;

// Weight factors for different signal types
const WEIGHTS = {
  browsing: 0.3,
  shopping: 0.4,
  usage: 0.3,
};

// Target levels for max score
const TARGETS = {
  browsingCount: 100, // 100 browsing signals per week for max
  shoppingCount: 20, // 20 shopping intents per week for max
  usageMinutes: 300, // 5 hours per week for max
};

interface RewardCalculation {
  totalEarned: number;
  weeklyReward: number;
  pendingReward: number;
  contributionScore: number;
  lastUpdated: string;
}

function calculateContributionScore(contributions: Contribution[]): number {
  // Sum up contributions for the week
  const totals = contributions.reduce(
    (acc, c) => ({
      browsing: acc.browsing + c.browsing_count,
      shopping: acc.shopping + c.shopping_count,
      usage: acc.usage + c.usage_minutes,
    }),
    { browsing: 0, shopping: 0, usage: 0 }
  );

  // Calculate normalized scores (0-1 for each type)
  const browsingScore = Math.min(1, totals.browsing / TARGETS.browsingCount);
  const shoppingScore = Math.min(1, totals.shopping / TARGETS.shoppingCount);
  const usageScore = Math.min(1, totals.usage / TARGETS.usageMinutes);

  // Weighted average
  const weightedScore =
    browsingScore * WEIGHTS.browsing +
    shoppingScore * WEIGHTS.shopping +
    usageScore * WEIGHTS.usage;

  return weightedScore;
}

export function calculateRewards(userId: string): RewardCalculation {
  const weeklyContributions = getWeeklyContributions(userId);
  const contributionScore = calculateContributionScore(weeklyContributions);
  const weeklyReward = BASE_WEEKLY_RATE * contributionScore;

  return {
    totalEarned: getTotalEarned(userId),
    weeklyReward: Math.round(weeklyReward * 100) / 100,
    pendingReward: getPendingRewards(userId),
    contributionScore: Math.round(contributionScore * 1000) / 1000,
    lastUpdated: new Date().toISOString(),
  };
}

export function processWeeklyReward(userId: string): number {
  const { weeklyReward, contributionScore } = calculateRewards(userId);

  if (contributionScore === 0) {
    return 0;
  }

  // Create reward record
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  createReward(
    userId,
    weeklyReward,
    weekAgo.toISOString().split('T')[0],
    now.toISOString().split('T')[0]
  );

  return weeklyReward;
}

export function estimateWeeklyReward(
  browsingCount: number,
  shoppingCount: number,
  usageMinutes: number
): number {
  const browsingScore = Math.min(1, browsingCount / TARGETS.browsingCount);
  const shoppingScore = Math.min(1, shoppingCount / TARGETS.shoppingCount);
  const usageScore = Math.min(1, usageMinutes / TARGETS.usageMinutes);

  const weightedScore =
    browsingScore * WEIGHTS.browsing +
    shoppingScore * WEIGHTS.shopping +
    usageScore * WEIGHTS.usage;

  return Math.round(BASE_WEEKLY_RATE * weightedScore * 100) / 100;
}
