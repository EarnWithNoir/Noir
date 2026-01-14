interface AnalyticsEvent {
  type: string;
  timestamp: number;
  category?: string;
}

interface SessionData {
  events: AnalyticsEvent[];
  sessionStart: number;
  version: string;
}

class Analytics {
  private events: AnalyticsEvent[] = [];
  private sessionStart: number;
  private readonly storageKey = "noir_analytics_session";
  private readonly version = "1.0.0";

  constructor() {
    this.sessionStart = Date.now();
    this.loadSession();
  }

  private loadSession() {
    try {
      const stored = sessionStorage.getItem(this.storageKey);
      if (stored) {
        const data: SessionData = JSON.parse(stored);
        this.events = data.events || [];
      }
    } catch (err) {
      console.debug("Analytics session load failed", err);
    }
  }

  private saveSession() {
    try {
      const data: SessionData = {
        events: this.events,
        sessionStart: this.sessionStart,
        version: this.version,
      };
      sessionStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (err) {
      console.debug("Analytics session save failed", err);
    }
  }

  track(eventType: string, category?: string) {
    const event: AnalyticsEvent = {
      type: eventType,
      timestamp: Date.now(),
      category,
    };

    this.events.push(event);

    if (this.events.length > 50) {
      this.events = this.events.slice(-50);
    }

    this.saveSession();
  }

  getSessionDuration(): number {
    return Math.floor((Date.now() - this.sessionStart) / 1000);
  }

  getEventCount(eventType?: string): number {
    if (!eventType) return this.events.length;
    return this.events.filter((e) => e.type === eventType).length;
  }

  clearSession() {
    this.events = [];
    sessionStorage.removeItem(this.storageKey);
  }
}

export const analytics = new Analytics();
