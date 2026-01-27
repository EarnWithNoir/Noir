import type { AnonymizedSignal, ToggleState } from './signals';

export type MessageType =
  | 'TOGGLE_CHANGED'
  | 'SIGNAL_COLLECTED'
  | 'GET_TOGGLE_STATE'
  | 'UPLOAD_SIGNALS'
  | 'GET_STATS';

export interface ToggleChangedMessage {
  type: 'TOGGLE_CHANGED';
  payload: {
    id: keyof ToggleState;
    enabled: boolean;
  };
}

export interface SignalCollectedMessage {
  type: 'SIGNAL_COLLECTED';
  payload: AnonymizedSignal;
}

export interface GetToggleStateMessage {
  type: 'GET_TOGGLE_STATE';
}

export interface UploadSignalsMessage {
  type: 'UPLOAD_SIGNALS';
}

export interface GetStatsMessage {
  type: 'GET_STATS';
}

export type ExtensionMessage =
  | ToggleChangedMessage
  | SignalCollectedMessage
  | GetToggleStateMessage
  | UploadSignalsMessage
  | GetStatsMessage;

export interface MessageResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
