import { type WarCountdownParts } from './countdown-time.js';

export type WarCountdownState = 'idle' | 'running' | 'paused' | 'finished';

export type WarCountdownDirection = 'down' | 'up';

export type WarCountdownClock = number | Date | (() => number);

export interface WarCountdownTickDetail {
  parts: WarCountdownParts;
  remaining: number;
  elapsed: number;
  state: WarCountdownState;
}

export interface WarCountdownStateDetail {
  state: WarCountdownState;
  previous: WarCountdownState;
}

export interface WarCountdownAddDetail {
  ms: number;
  remaining: number;
}

export interface WarCountdownTargetDetail {
  index: number;
  target: number | undefined;
}
