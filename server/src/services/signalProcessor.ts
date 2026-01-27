import { upsertContribution, updateUserLastActive } from '../db/index.js';

export interface Signal {
  type: 'browsing' | 'shopping' | 'usage';
  category: string;
  timestamp: number;
  sessionId: string;
  metadata?: {
    duration?: number;
    intent?: 'browse' | 'cart' | 'checkout';
  };
}

interface ProcessedSignals {
  browsingCount: number;
  shoppingCount: number;
  usageMinutes: number;
}

export function processSignals(userId: string, signals: Signal[]): ProcessedSignals {
  const result: ProcessedSignals = {
    browsingCount: 0,
    shoppingCount: 0,
    usageMinutes: 0,
  };

  // Group signals by date
  const signalsByDate = new Map<string, Signal[]>();

  for (const signal of signals) {
    const date = new Date(signal.timestamp).toISOString().split('T')[0];
    if (!signalsByDate.has(date)) {
      signalsByDate.set(date, []);
    }
    signalsByDate.get(date)!.push(signal);
  }

  // Process signals for each date
  for (const [date, dateSignals] of signalsByDate) {
    let browsingCount = 0;
    let shoppingCount = 0;
    let usageMinutes = 0;

    for (const signal of dateSignals) {
      switch (signal.type) {
        case 'browsing':
          browsingCount++;
          result.browsingCount++;
          break;

        case 'shopping':
          shoppingCount++;
          result.shoppingCount++;
          break;

        case 'usage':
          if (signal.metadata?.duration) {
            const minutes = Math.floor(signal.metadata.duration / 60);
            usageMinutes += minutes;
            result.usageMinutes += minutes;
          }
          break;
      }
    }

    // Update contribution for this date
    upsertContribution(userId, date, browsingCount, shoppingCount, usageMinutes);
  }

  // Update user's last active timestamp
  updateUserLastActive(userId);

  return result;
}

// Validate signal structure
export function validateSignal(signal: unknown): signal is Signal {
  if (typeof signal !== 'object' || signal === null) {
    return false;
  }

  const s = signal as Record<string, unknown>;

  if (!['browsing', 'shopping', 'usage'].includes(s.type as string)) {
    return false;
  }

  if (typeof s.category !== 'string' || s.category.length === 0) {
    return false;
  }

  if (typeof s.timestamp !== 'number' || s.timestamp <= 0) {
    return false;
  }

  if (typeof s.sessionId !== 'string' || s.sessionId.length === 0) {
    return false;
  }

  return true;
}
