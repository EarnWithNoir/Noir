import { describe, it, expect } from 'vitest';
import { validateSignal, type Signal } from './signalProcessor.js';

describe('signalProcessor', () => {
  describe('validateSignal', () => {
    it('should accept valid browsing signal', () => {
      const signal: Signal = {
        type: 'browsing',
        category: 'news',
        timestamp: Date.now(),
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(true);
    });

    it('should accept valid shopping signal', () => {
      const signal: Signal = {
        type: 'shopping',
        category: 'electronics',
        timestamp: Date.now(),
        sessionId: 'session-456',
        metadata: {
          intent: 'cart',
        },
      };
      expect(validateSignal(signal)).toBe(true);
    });

    it('should accept valid usage signal with duration', () => {
      const signal: Signal = {
        type: 'usage',
        category: 'active',
        timestamp: Date.now(),
        sessionId: 'session-789',
        metadata: {
          duration: 3600,
        },
      };
      expect(validateSignal(signal)).toBe(true);
    });

    it('should reject null', () => {
      expect(validateSignal(null)).toBe(false);
    });

    it('should reject undefined', () => {
      expect(validateSignal(undefined)).toBe(false);
    });

    it('should reject non-object', () => {
      expect(validateSignal('string')).toBe(false);
      expect(validateSignal(123)).toBe(false);
      expect(validateSignal([])).toBe(false);
    });

    it('should reject invalid signal type', () => {
      const signal = {
        type: 'invalid',
        category: 'test',
        timestamp: Date.now(),
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject empty category', () => {
      const signal = {
        type: 'browsing',
        category: '',
        timestamp: Date.now(),
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject non-string category', () => {
      const signal = {
        type: 'browsing',
        category: 123,
        timestamp: Date.now(),
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject invalid timestamp', () => {
      const signal = {
        type: 'browsing',
        category: 'test',
        timestamp: 0,
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject negative timestamp', () => {
      const signal = {
        type: 'browsing',
        category: 'test',
        timestamp: -1,
        sessionId: 'session-123',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject empty sessionId', () => {
      const signal = {
        type: 'browsing',
        category: 'test',
        timestamp: Date.now(),
        sessionId: '',
      };
      expect(validateSignal(signal)).toBe(false);
    });

    it('should reject missing required fields', () => {
      expect(validateSignal({ type: 'browsing' })).toBe(false);
      expect(validateSignal({ type: 'browsing', category: 'test' })).toBe(false);
      expect(validateSignal({ type: 'browsing', category: 'test', timestamp: Date.now() })).toBe(false);
    });
  });
});
