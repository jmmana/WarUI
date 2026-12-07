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

/** A clock that only moves when `advance` is called. */
export function createPinInputFakeClock(): PinInputClock & {
  advance(seconds: number): void;
} {
  const timers = new Set<() => void>();
  return {
    setInterval(run) {
      timers.add(run);
      return run;
    },
    clearInterval(handle) {
      timers.delete(handle as () => void);
    },
    advance(seconds) {
      for (let i = 0; i < seconds; i += 1) for (const run of [...timers]) run();
    },
  };
}

/** Attribute sets to capture in visual regression runs. */
export const PIN_INPUT_REFERENCE_STATES: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  empty: {},
  partial: { value: '123' },
  complete: { value: '123456' },
  masked: { value: '123456', mask: '' },
  error: { value: '123456', state: 'error' },
  success: { value: '123456', state: 'success' },
  disabled: { disabled: '' },
  loading: { loading: '' },
};

export interface PinInputSnapshot {
  length: number;
  filled: number;
  state: string;
  disabled: boolean;
  readonly: boolean;
  lockedOut: boolean;
  complete: boolean;
}
