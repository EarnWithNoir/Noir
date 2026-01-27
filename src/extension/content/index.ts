import { categorizeUrl } from './categorizer';
import { detectShoppingIntent, observeAddToCart } from './shopping';
import { startUsageTracking } from './usage';
import type { AnonymizedSignal, ToggleState } from '../types/signals';

// Session ID that rotates every 24 hours
let sessionId: string = '';
let sessionExpiry: number = 0;

// Track state
let toggleState: ToggleState = {
  browsing: true,
  shopping: true,
  usage: true,
  search: false,
};
let usageCleanup: (() => void) | null = null;
let shoppingObserver: MutationObserver | null = null;
let hasReportedBrowsing = false;

function getSessionId(): string {
  const now = Date.now();
  if (!sessionId || now > sessionExpiry) {
    sessionId = crypto.randomUUID();
    sessionExpiry = now + 24 * 60 * 60 * 1000; // 24 hours
  }
  return sessionId;
}

async function sendSignal(signal: AnonymizedSignal): Promise<void> {
  try {
    await chrome.runtime.sendMessage({
      type: 'SIGNAL_COLLECTED',
      payload: signal,
    });
  } catch (err) {
    console.debug('Failed to send signal:', err);
  }
}

async function loadToggleState(): Promise<void> {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'GET_TOGGLE_STATE',
    });
    if (response?.success && response.data) {
      toggleState = response.data;
    }
  } catch (err) {
    console.debug('Failed to load toggle state:', err);
  }
}

function collectBrowsingSignal(category: string): void {
  if (!toggleState.browsing || hasReportedBrowsing) return;

  const signal: AnonymizedSignal = {
    type: 'browsing',
    category,
    timestamp: Date.now(),
    sessionId: getSessionId(),
  };

  sendSignal(signal);
  hasReportedBrowsing = true;
}

function collectShoppingSignal(intent: 'browse' | 'cart' | 'checkout'): void {
  if (!toggleState.shopping) return;

  const signal: AnonymizedSignal = {
    type: 'shopping',
    category: 'shopping',
    timestamp: Date.now(),
    sessionId: getSessionId(),
    metadata: { intent },
  };

  sendSignal(signal);
}

function collectUsageSignal(category: string, duration: number): void {
  if (!toggleState.usage) return;

  const signal: AnonymizedSignal = {
    type: 'usage',
    category,
    timestamp: Date.now(),
    sessionId: getSessionId(),
    metadata: { duration },
  };

  sendSignal(signal);
}

function setupCollectors(): void {
  const url = window.location.href;
  const category = categorizeUrl(url);

  // Skip internal Chrome pages
  if (url.startsWith('chrome://') || url.startsWith('chrome-extension://')) {
    return;
  }

  // Collect browsing signal
  collectBrowsingSignal(category);

  // Check for shopping intent
  if (toggleState.shopping && category === 'shopping') {
    const intent = detectShoppingIntent();
    if (intent) {
      collectShoppingSignal(intent);
    }

    // Observe add-to-cart actions
    shoppingObserver = observeAddToCart(() => {
      collectShoppingSignal('cart');
    });
  }

  // Start usage tracking
  if (toggleState.usage) {
    usageCleanup = startUsageTracking(category, (cat, duration) => {
      collectUsageSignal(cat, duration);
    });
  }
}

function cleanup(): void {
  if (usageCleanup) {
    usageCleanup();
    usageCleanup = null;
  }
  if (shoppingObserver) {
    shoppingObserver.disconnect();
    shoppingObserver = null;
  }
}

// Listen for toggle state updates from background
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TOGGLE_STATE_UPDATED') {
    const { id, enabled } = message.payload;
    toggleState[id as keyof ToggleState] = enabled;

    // Handle usage tracking toggle
    if (id === 'usage') {
      if (enabled && !usageCleanup) {
        const category = categorizeUrl(window.location.href);
        usageCleanup = startUsageTracking(category, collectUsageSignal);
      } else if (!enabled && usageCleanup) {
        usageCleanup();
        usageCleanup = null;
      }
    }
  }
});

// Clean up on page unload
window.addEventListener('beforeunload', cleanup);

// Initialize
async function init(): Promise<void> {
  await loadToggleState();
  setupCollectors();
}

// Run initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init());
} else {
  init();
}
