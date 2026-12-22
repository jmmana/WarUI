/** Timers, diagnostics and reference states for WarPinInput. */

/** Replaceable timers, so tests and demos can drive time. */
export interface PinInputClock {
  setInterval(run: () => void, ms: number): unknown;
  clearInterval(handle: unknown): void;
}

const subscribers = new Set<() => void>();
let shared: ReturnType<typeof setInterval> | undefined;

/** One interval shared by every instance; stops when the last one leaves. */
export function subscribePinInputTick(run: () => void): () => void {
  subscribers.add(run);
  shared ??= setInterval(() => {
    for (const subscriber of [...subscribers]) subscriber();
  }, 1000);
  return () => {
    subscribers.delete(run);
    if (subscribers.size === 0 && shared !== undefined) {
      clearInterval(shared);
      shared = undefined;
    }
  };
}

export function pinInputTickSubscribers(): number {
  return subscribers.size;
}

export interface PinInputSnapshot {
  length: number;
  filled: number;
  state: string;
  disabled: boolean;
  readonly: boolean;
  lockedOut: boolean;
  complete: boolean;
}

export {
  createPinInputFakeClock,
  PIN_INPUT_REFERENCE_STATES,
} from './pin-input-fake-clock.js';
