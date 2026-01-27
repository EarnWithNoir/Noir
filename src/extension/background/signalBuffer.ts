import type { AnonymizedSignal, SignalBatch } from '../types/signals';

const BUFFER_KEY = 'signalBuffer';
const MAX_BUFFER_SIZE = 100;
const BATCH_SIZE = 50;

export class SignalBuffer {
  private buffer: AnonymizedSignal[] = [];

  async init(): Promise<void> {
    try {
      const result = await chrome.storage.local.get([BUFFER_KEY]);
      this.buffer = result[BUFFER_KEY] || [];
    } catch (err) {
      console.error('Failed to load signal buffer:', err);
      this.buffer = [];
    }
  }

  async add(signal: AnonymizedSignal): Promise<void> {
    this.buffer.push(signal);

    // Trim buffer if too large
    if (this.buffer.length > MAX_BUFFER_SIZE) {
      this.buffer = this.buffer.slice(-MAX_BUFFER_SIZE);
    }

    await this.persist();
  }

  async getBatch(): Promise<SignalBatch | null> {
    if (this.buffer.length === 0) {
      return null;
    }

    const signals = this.buffer.slice(0, BATCH_SIZE);
    return {
      signals,
      batchId: crypto.randomUUID(),
      createdAt: Date.now(),
    };
  }

  async removeBatch(count: number): Promise<void> {
    this.buffer = this.buffer.slice(count);
    await this.persist();
  }

  async clear(): Promise<void> {
    this.buffer = [];
    await this.persist();
  }

  get size(): number {
    return this.buffer.length;
  }

  private async persist(): Promise<void> {
    try {
      await chrome.storage.local.set({ [BUFFER_KEY]: this.buffer });
    } catch (err) {
      console.error('Failed to persist signal buffer:', err);
    }
  }
}

export const signalBuffer = new SignalBuffer();
