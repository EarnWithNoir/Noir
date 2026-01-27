import type { ExtensionMessage, MessageResponse } from '../types/messages';
import type { AnonymizedSignal, ToggleState } from '../types/signals';
import { signalBuffer } from './signalBuffer';
import { setupUploadAlarm, handleUploadAlarm, processUpload, getUploadStats } from './uploader';

// Initialize on service worker startup
async function initialize(): Promise<void> {
  console.log('Noir background service worker starting...');

  // Initialize signal buffer
  await signalBuffer.init();

  // Set up periodic upload alarm
  setupUploadAlarm();

  console.log('Noir background service worker initialized');
}

// Get current toggle state
async function getToggleState(): Promise<ToggleState> {
  try {
    const result = await chrome.storage.local.get(['toggleStates']);
    if (result.toggleStates) {
      return {
        browsing: result.toggleStates.browsing ?? true,
        shopping: result.toggleStates.shopping ?? true,
        usage: result.toggleStates.usage ?? true,
        search: result.toggleStates.search ?? false,
      };
    }
  } catch (err) {
    console.error('Failed to get toggle state:', err);
  }

  return {
    browsing: true,
    shopping: true,
    usage: true,
    search: false,
  };
}

// Handle messages from popup and content scripts
function handleMessage(
  message: ExtensionMessage,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: MessageResponse) => void
): boolean {
  switch (message.type) {
    case 'SIGNAL_COLLECTED':
      handleSignalCollected(message.payload)
        .then(() => sendResponse({ success: true }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true;

    case 'GET_TOGGLE_STATE':
      getToggleState()
        .then((data) => sendResponse({ success: true, data }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true;

    case 'TOGGLE_CHANGED':
      handleToggleChanged(message.payload)
        .then(() => sendResponse({ success: true }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true;

    case 'UPLOAD_SIGNALS':
      processUpload()
        .then(() => sendResponse({ success: true }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true;

    case 'GET_STATS':
      getUploadStats()
        .then((data) => sendResponse({ success: true, data }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true;

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
      return false;
  }
}

async function handleSignalCollected(signal: AnonymizedSignal): Promise<void> {
  // Validate signal type is enabled
  const toggleState = await getToggleState();

  if (signal.type === 'browsing' && !toggleState.browsing) return;
  if (signal.type === 'shopping' && !toggleState.shopping) return;
  if (signal.type === 'usage' && !toggleState.usage) return;

  // Add jitter to timestamp (±5 minutes)
  const jitter = (Math.random() - 0.5) * 10 * 60 * 1000;
  signal.timestamp = signal.timestamp + jitter;

  await signalBuffer.add(signal);
}

async function handleToggleChanged(payload: {
  id: keyof ToggleState;
  enabled: boolean;
}): Promise<void> {
  // Broadcast to all tabs
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id) {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: 'TOGGLE_STATE_UPDATED',
          payload,
        });
      } catch {
        // Tab might not have content script loaded
      }
    }
  }
}

// Event listeners
chrome.runtime.onInstalled.addListener(() => {
  console.log('Noir extension installed');
  initialize().catch(console.error);
});

chrome.runtime.onStartup.addListener(() => {
  initialize().catch(console.error);
});

chrome.runtime.onMessage.addListener(handleMessage);

chrome.alarms.onAlarm.addListener(handleUploadAlarm);

// Initialize immediately
initialize().catch(console.error);
