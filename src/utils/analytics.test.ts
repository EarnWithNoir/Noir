import { describe, it, expect, beforeEach, vi } from 'vitest';
import { analytics } from './analytics';

describe('Analytics', () => {
  beforeEach(() => {
    analytics.clearSession();
  });

  describe('track', () => {
    it('should track events', () => {
      analytics.track('page_view', 'home');
      expect(analytics.getEventCount()).toBe(1);
    });

    it('should track events with category', () => {
      analytics.track('click', 'settings');
      expect(analytics.getEventCount('click')).toBe(1);
    });

    it('should track multiple events', () => {
      analytics.track('page_view', 'home');
      analytics.track('click', 'button');
      analytics.track('page_view', 'settings');

      expect(analytics.getEventCount()).toBe(3);
      expect(analytics.getEventCount('page_view')).toBe(2);
      expect(analytics.getEventCount('click')).toBe(1);
    });

    it('should limit stored events to 50', () => {
      for (let i = 0; i < 60; i++) {
        analytics.track(`event_${i}`);
      }
      expect(analytics.getEventCount()).toBe(50);
    });
  });

  describe('getSessionDuration', () => {
    it('should return session duration in seconds', () => {
      const duration = analytics.getSessionDuration();
      expect(typeof duration).toBe('number');
      expect(duration).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getEventCount', () => {
    it('should return 0 for empty session', () => {
      expect(analytics.getEventCount()).toBe(0);
    });

    it('should return total count without filter', () => {
      analytics.track('event1');
      analytics.track('event2');
      expect(analytics.getEventCount()).toBe(2);
    });

    it('should filter by event type', () => {
      analytics.track('type_a');
      analytics.track('type_b');
      analytics.track('type_a');

      expect(analytics.getEventCount('type_a')).toBe(2);
      expect(analytics.getEventCount('type_b')).toBe(1);
      expect(analytics.getEventCount('type_c')).toBe(0);
    });
  });

  describe('clearSession', () => {
    it('should clear all events', () => {
      analytics.track('event1');
      analytics.track('event2');
      analytics.clearSession();

      expect(analytics.getEventCount()).toBe(0);
    });
  });
});
