import { createManualClock } from '../../base/reliability-kit.js';

/** Display modes supported by `WarSpinner`. */
export const SPINNER_MODES = ['inline', 'overlay', 'fullscreen'] as const;

export type WarSpinnerMode = (typeof SPINNER_MODES)[number];

/** Spinner drawing types that do not render a determinate progress arc. */
export const INDETERMINATE_ONLY_TYPES = [
  'dots',
  'bars',
  'pulse',
  'orbit',
  'text',
] as const;

/** A clock abstraction used for deterministic tests and headless controllers. */
export interface WarSpinnerClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** Default clock delegating to runtime globals so fake timers work transparently. */
export const systemSpinnerClock: WarSpinnerClock = {
  now: () => Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** Manual deterministic clock for unit tests and live demos. */
export function createSpinnerFakeClock(start = 0): WarSpinnerClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  return createManualClock(start);
}

/** Detail payload of `war-spinner-stall`. */
export interface WarSpinnerStallDetail {
  elapsedMs: number;
  value: number | undefined;
}
