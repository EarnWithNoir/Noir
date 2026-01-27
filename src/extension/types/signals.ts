export interface AnonymizedSignal {
  type: 'browsing' | 'shopping' | 'usage';
  category: string;
  timestamp: number;
  sessionId: string;
  metadata?: {
    duration?: number;
    intent?: 'browse' | 'cart' | 'checkout';
  };
}

export interface SignalBatch {
  signals: AnonymizedSignal[];
  batchId: string;
  createdAt: number;
}

export interface ToggleState {
  browsing: boolean;
  shopping: boolean;
  usage: boolean;
  search: boolean;
}

export const DEFAULT_TOGGLE_STATE: ToggleState = {
  browsing: true,
  shopping: true,
  usage: true,
  search: false,
};
