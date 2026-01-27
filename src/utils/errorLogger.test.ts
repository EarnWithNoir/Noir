import { describe, it, expect, beforeEach, vi } from 'vitest';
import { errorLogger } from './errorLogger';

describe('ErrorLogger', () => {
  beforeEach(() => {
    errorLogger.clearLogs();
  });

  describe('log', () => {
    it('should log errors with message', () => {
      errorLogger.log('Test error');
      expect(errorLogger.getLogCount()).toBe(1);
    });

    it('should log errors with component', () => {
      errorLogger.log('Test error', 'TestComponent');
      const logs = errorLogger.getLogs();
      expect(logs[0].component).toBe('TestComponent');
    });

    it('should default severity to medium', () => {
      errorLogger.log('Test error');
      const logs = errorLogger.getLogs();
      expect(logs[0].severity).toBe('medium');
    });

    it('should accept custom severity', () => {
      errorLogger.log('Critical error', 'App', 'high');
      errorLogger.log('Minor issue', 'App', 'low');

      expect(errorLogger.getLogCount('high')).toBe(1);
      expect(errorLogger.getLogCount('low')).toBe(1);
    });

    it('should limit logs to 20', () => {
      for (let i = 0; i < 25; i++) {
        errorLogger.log(`Error ${i}`);
      }
      expect(errorLogger.getLogCount()).toBe(20);
    });

    it('should include timestamp', () => {
      const before = Date.now();
      errorLogger.log('Test error');
      const after = Date.now();

      const logs = errorLogger.getLogs();
      expect(logs[0].timestamp).toBeGreaterThanOrEqual(before);
      expect(logs[0].timestamp).toBeLessThanOrEqual(after);
    });
  });

  describe('getLogs', () => {
    it('should return empty array when no logs', () => {
      expect(errorLogger.getLogs()).toEqual([]);
    });

    it('should return copy of logs', () => {
      errorLogger.log('Test error');
      const logs1 = errorLogger.getLogs();
      const logs2 = errorLogger.getLogs();

      expect(logs1).not.toBe(logs2);
      expect(logs1).toEqual(logs2);
    });

    it('should return all logged errors', () => {
      errorLogger.log('Error 1', 'Component1', 'low');
      errorLogger.log('Error 2', 'Component2', 'high');

      const logs = errorLogger.getLogs();
      expect(logs).toHaveLength(2);
      expect(logs[0].message).toBe('Error 1');
      expect(logs[1].message).toBe('Error 2');
    });
  });

  describe('clearLogs', () => {
    it('should clear all logs', () => {
      errorLogger.log('Error 1');
      errorLogger.log('Error 2');
      errorLogger.clearLogs();

      expect(errorLogger.getLogCount()).toBe(0);
    });
  });

  describe('getLogCount', () => {
    it('should return 0 for no logs', () => {
      expect(errorLogger.getLogCount()).toBe(0);
    });

    it('should return total count without filter', () => {
      errorLogger.log('Error 1', undefined, 'low');
      errorLogger.log('Error 2', undefined, 'high');
      expect(errorLogger.getLogCount()).toBe(2);
    });

    it('should filter by severity', () => {
      errorLogger.log('Low 1', undefined, 'low');
      errorLogger.log('Low 2', undefined, 'low');
      errorLogger.log('High 1', undefined, 'high');
      errorLogger.log('Medium 1', undefined, 'medium');

      expect(errorLogger.getLogCount('low')).toBe(2);
      expect(errorLogger.getLogCount('high')).toBe(1);
      expect(errorLogger.getLogCount('medium')).toBe(1);
    });
  });
});
