import type { AnonymizedSignal } from '../types/signals';

const API_BASE_URL = 'http://localhost:3000/api';

export interface RewardsData {
  totalEarned: number;
  weeklyReward: number;
  pendingReward: number;
  lastUpdated: string;
}

export interface StatsData {
  browsingCount: number;
  shoppingCount: number;
  usageMinutes: number;
  contributionScore: number;
}

export interface AuthResponse {
  token: string;
  userId: string;
}

class ApiClient {
  private token: string | null = null;

  async init(): Promise<void> {
    try {
      const result = await chrome.storage.local.get(['authToken']);
      this.token = result.authToken || null;
    } catch {
      // Fallback for development
      this.token = localStorage.getItem('authToken');
    }
  }

  private async setToken(token: string): Promise<void> {
    this.token = token;
    try {
      await chrome.storage.local.set({ authToken: token });
    } catch {
      localStorage.setItem('authToken', token);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async register(walletAddress: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ walletAddress }),
    });
    await this.setToken(data.token);
    return data;
  }

  async verify(walletAddress: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ walletAddress }),
    });
    await this.setToken(data.token);
    return data;
  }

  async uploadSignals(signals: AnonymizedSignal[]): Promise<{ received: number }> {
    return this.request('/signals', {
      method: 'POST',
      body: JSON.stringify({ signals }),
    });
  }

  async getRewards(): Promise<RewardsData> {
    return this.request('/rewards');
  }

  async getStats(): Promise<StatsData> {
    return this.request('/stats');
  }
}

export const apiClient = new ApiClient();

// Initialize on load
apiClient.init().catch(console.error);
