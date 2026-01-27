import type { AnonymizedSignal } from '../types/signals';
import { signalBuffer } from './signalBuffer';

const API_BASE_URL = 'http://localhost:3000/api';
const UPLOAD_ALARM_NAME = 'uploadSignals';
const UPLOAD_INTERVAL_MINUTES = 5;
const MAX_RETRIES = 3;
const RATE_LIMIT_SIGNALS_PER_HOUR = 100;

interface UploadState {
  lastUploadTime: number;
  signalsUploadedThisHour: number;
  hourStartTime: number;
}

let uploadState: UploadState = {
  lastUploadTime: 0,
  signalsUploadedThisHour: 0,
  hourStartTime: Date.now(),
};

async function getAuthToken(): Promise<string | null> {
  try {
    const result = await chrome.storage.local.get(['authToken']);
    return result.authToken || null;
  } catch {
    return null;
  }
}

function checkRateLimit(signalCount: number): boolean {
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;

  // Reset hourly counter if needed
  if (uploadState.hourStartTime < hourAgo) {
    uploadState.hourStartTime = now;
    uploadState.signalsUploadedThisHour = 0;
  }

  return uploadState.signalsUploadedThisHour + signalCount <= RATE_LIMIT_SIGNALS_PER_HOUR;
}

async function uploadBatch(signals: AnonymizedSignal[]): Promise<boolean> {
  const token = await getAuthToken();
  if (!token) {
    console.warn('No auth token available, skipping upload');
    return false;
  }

  if (!checkRateLimit(signals.length)) {
    console.warn('Rate limit exceeded, skipping upload');
    return false;
  }

  let retries = 0;
  while (retries < MAX_RETRIES) {
    try {
      const response = await fetch(`${API_BASE_URL}/signals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ signals }),
      });

      if (response.ok) {
        uploadState.signalsUploadedThisHour += signals.length;
        uploadState.lastUploadTime = Date.now();
        return true;
      }

      if (response.status === 429) {
        console.warn('Rate limited by server');
        return false;
      }

      retries++;
    } catch (err) {
      console.error('Upload failed:', err);
      retries++;
    }

    // Exponential backoff
    if (retries < MAX_RETRIES) {
      await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, retries)));
    }
  }

  return false;
}

export async function processUpload(): Promise<void> {
  const batch = await signalBuffer.getBatch();
  if (!batch || batch.signals.length === 0) {
    return;
  }

  console.log(`Uploading ${batch.signals.length} signals...`);
  const success = await uploadBatch(batch.signals);

  if (success) {
    await signalBuffer.removeBatch(batch.signals.length);
    console.log('Upload successful');
  } else {
    console.warn('Upload failed, signals will be retried later');
  }
}

export function setupUploadAlarm(): void {
  chrome.alarms.create(UPLOAD_ALARM_NAME, {
    periodInMinutes: UPLOAD_INTERVAL_MINUTES,
  });
}

export function handleUploadAlarm(alarm: chrome.alarms.Alarm): void {
  if (alarm.name === UPLOAD_ALARM_NAME) {
    processUpload().catch(console.error);
  }
}

export async function getUploadStats(): Promise<{
  bufferedSignals: number;
  lastUpload: number;
  signalsThisHour: number;
}> {
  return {
    bufferedSignals: signalBuffer.size,
    lastUpload: uploadState.lastUploadTime,
    signalsThisHour: uploadState.signalsUploadedThisHour,
  };
}
