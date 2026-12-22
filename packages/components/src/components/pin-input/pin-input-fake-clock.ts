/** A clock driven by hand and sample attribute sets, for tests and docs. */
import type { PinInputClock } from './pin-input-runtime.js';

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
