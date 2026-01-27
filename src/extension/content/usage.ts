// Usage time tracking
// Tracks time spent per category (never per URL)

const MIN_ACTIVE_DURATION_MS = 5000; // Minimum 5 seconds to count
const IDLE_TIMEOUT_MS = 60000; // 1 minute of inactivity = idle
const REPORT_INTERVAL_MS = 60000; // Report every minute

interface UsageSession {
  category: string;
  startTime: number;
  activeTime: number;
  lastActivityTime: number;
  isActive: boolean;
}

let currentSession: UsageSession | null = null;
let reportCallback: ((category: string, duration: number) => void) | null = null;

function isUserActive(): boolean {
  if (!currentSession) return false;
  return Date.now() - currentSession.lastActivityTime < IDLE_TIMEOUT_MS;
}

function updateActivity(): void {
  if (!currentSession) return;

  const now = Date.now();

  if (currentSession.isActive) {
    // Add time since last update
    const elapsed = now - currentSession.lastActivityTime;
    if (elapsed < IDLE_TIMEOUT_MS) {
      currentSession.activeTime += elapsed;
    }
  }

  currentSession.lastActivityTime = now;
  currentSession.isActive = true;
}

function handleVisibilityChange(): void {
  if (!currentSession) return;

  if (document.hidden) {
    // Page became hidden - stop tracking
    if (currentSession.isActive) {
      updateActivity();
      currentSession.isActive = false;
    }
  } else {
    // Page became visible - resume tracking
    currentSession.lastActivityTime = Date.now();
    currentSession.isActive = true;
  }
}

function handleUserActivity(): void {
  if (!currentSession) return;
  updateActivity();
}

function reportUsage(): void {
  if (!currentSession || !reportCallback) return;

  const duration = Math.floor(currentSession.activeTime / 1000); // Convert to seconds

  if (duration >= MIN_ACTIVE_DURATION_MS / 1000) {
    reportCallback(currentSession.category, duration);
    // Reset active time after reporting
    currentSession.activeTime = 0;
  }
}

export function startUsageTracking(
  category: string,
  onReport: (category: string, duration: number) => void
): () => void {
  // Clean up any existing session
  stopUsageTracking();

  currentSession = {
    category,
    startTime: Date.now(),
    activeTime: 0,
    lastActivityTime: Date.now(),
    isActive: !document.hidden,
  };

  reportCallback = onReport;

  // Track user activity
  const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
  const throttledActivity = throttle(handleUserActivity, 1000);

  activityEvents.forEach((event) => {
    document.addEventListener(event, throttledActivity, { passive: true });
  });

  // Track visibility changes
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Set up periodic reporting
  const reportInterval = setInterval(reportUsage, REPORT_INTERVAL_MS);

  // Idle check interval
  const idleCheckInterval = setInterval(() => {
    if (currentSession && currentSession.isActive && !isUserActive()) {
      currentSession.isActive = false;
    }
  }, 10000);

  // Return cleanup function
  return () => {
    activityEvents.forEach((event) => {
      document.removeEventListener(event, throttledActivity);
    });
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    clearInterval(reportInterval);
    clearInterval(idleCheckInterval);

    // Final report before cleanup
    if (currentSession && currentSession.activeTime > 0) {
      reportUsage();
    }

    currentSession = null;
    reportCallback = null;
  };
}

export function stopUsageTracking(): void {
  if (currentSession && reportCallback && currentSession.activeTime > 0) {
    reportUsage();
  }
  currentSession = null;
  reportCallback = null;
}

export function getCurrentSessionDuration(): number {
  if (!currentSession) return 0;
  updateActivity();
  return Math.floor(currentSession.activeTime / 1000);
}

// Utility function for throttling
function throttle<T extends (...args: unknown[]) => void>(
  func: T,
  limit: number
): T {
  let inThrottle = false;
  return ((...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  }) as T;
}
