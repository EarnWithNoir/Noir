import { describe, it, expect } from 'vitest';
import { estimateWeeklyReward } from './rewardEngine.js';

describe('rewardEngine', () => {
  describe('estimateWeeklyReward', () => {
    it('should return 0 for no activity', () => {
      const reward = estimateWeeklyReward(0, 0, 0);
      expect(reward).toBe(0);
    });

    it('should return max reward for maximum activity', () => {
      // Max targets: 100 browsing, 20 shopping, 300 minutes
      const reward = estimateWeeklyReward(100, 20, 300);
      expect(reward).toBe(12.80); // BASE_WEEKLY_RATE
    });

    it('should cap rewards at maximum targets', () => {
      // Even with more activity, reward shouldn't exceed base rate
      const reward = estimateWeeklyReward(200, 40, 600);
      expect(reward).toBe(12.80);
    });

    it('should calculate partial rewards correctly', () => {
      // 50% of each target
      const reward = estimateWeeklyReward(50, 10, 150);
      expect(reward).toBe(6.40); // 50% of 12.80
    });

    it('should weight shopping signals higher than browsing', () => {
      // Same percentage of target, different weights
      // 100% browsing only (weight 0.3) = 12.80 * 0.3 = 3.84
      const browsingOnly = estimateWeeklyReward(100, 0, 0);
      expect(browsingOnly).toBe(3.84);

      // 100% shopping only (weight 0.4) = 12.80 * 0.4 = 5.12
      const shoppingOnly = estimateWeeklyReward(0, 20, 0);
      expect(shoppingOnly).toBe(5.12);
    });

    it('should handle usage minutes correctly', () => {
      // 100% usage only (weight 0.3) = 12.80 * 0.3 = 3.84
      const usageOnly = estimateWeeklyReward(0, 0, 300);
      expect(usageOnly).toBe(3.84);
    });

    it('should round to 2 decimal places', () => {
      // Partial activity that would result in floating point
      const reward = estimateWeeklyReward(33, 7, 100);
      expect(reward.toString()).toMatch(/^\d+\.\d{1,2}$/);
    });
  });
});
