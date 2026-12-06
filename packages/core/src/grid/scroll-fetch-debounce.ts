import { GridConfigError, type GridApi } from './create-grid.js';

export type ScrollFetchSource = 'scroll' | 'keyboard' | 'programmatic';

/** Payload of `onFetchSkipped`. */
export interface FetchSkipped {
  readonly startIndex: number;
  readonly endIndex: number;
  /** Block ranges covered by the skipped window. Empty without `blockSize`. */
  readonly blockRanges: readonly {
    readonly startIndex: number;
    readonly endIndex: number;
  }[];
  readonly reason: 'velocity';
  /** Scroll velocity in rows per second that caused the skip. */
  readonly velocity: number;
}

export interface ScrollFetchDebounceOptions {
  /** Wait after the last fast scroll before fetching. 0 turns debouncing off. Defaults to 120. */
  readonly scrollFetchDebounceMs?: number;
  /** Rows per second above which fetching is deferred. Defaults to 1000. */
  readonly scrollVelocityThreshold?: number;
  /** Block size of the remote grid, used to report skipped block ranges. */
  readonly blockSize?: number;
  readonly onFetchSkipped?: (event: FetchSkipped) => void;
  readonly now?: () => number;
  readonly setTimer?: (run: () => void, ms: number) => unknown;
  readonly clearTimer?: (handle: unknown) => void;
}

export interface ScrollFetchDebouncer {
  /**
   * Reports the window in view. `scroll` is debounced when fast. `keyboard`
   * and `programmatic` fetch immediately. Returns what happened.
   */
  scrollTo(
    startIndex: number,
    endIndex: number,
    source?: ScrollFetchSource,
  ): 'fetched' | 'deferred';
  /** Window waiting for the scroll to settle, if any. */
  getPending(): { startIndex: number; endIndex: number } | undefined;
  setDebounceMs(ms: number): void;
  setVelocityThreshold(rowsPerSecond: number): void;
  dispose(): void;
}

const nonNegative = (path: string, value: unknown): number => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
    throw new GridConfigError(path, 'expected a non-negative number');
  return value;
};

/** Delays remote block requests while the user scrolls faster than a threshold. */
export function createScrollFetchDebouncer<TRow extends object>(
  api: Pick<GridApi<TRow>, 'requestWindow'>,
  options: ScrollFetchDebounceOptions = {},
): ScrollFetchDebouncer {
  let debounceMs = nonNegative(
    'scrollFetchDebounceMs',
    options.scrollFetchDebounceMs ?? 120,
  );
  let threshold = nonNegative(
    'scrollVelocityThreshold',
    options.scrollVelocityThreshold ?? 1000,
  );
  const blockSize = options.blockSize;
  if (
    blockSize !== undefined &&
    (!Number.isSafeInteger(blockSize) || blockSize < 1)
  )
    throw new GridConfigError('blockSize', 'expected a positive safe integer');
  const now = options.now ?? (() => Date.now());
  const setTimer = options.setTimer ?? ((run, ms) => setTimeout(run, ms));
  const clearTimer =
    options.clearTimer ??
    ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
  let last: { start: number; time: number } | undefined;
  let pending: { startIndex: number; endIndex: number } | undefined;
  let timer: unknown;
  let hasTimer = false;
  let disposed = false;

  const stopTimer = () => {
    if (hasTimer) clearTimer(timer);
    hasTimer = false;
    pending = undefined;
  };
  const ranges = (start: number, end: number) => {
    if (blockSize === undefined) return [];
    const out: { startIndex: number; endIndex: number }[] = [];
    const first = Math.floor(start / blockSize);
    const stop = Math.ceil(end / blockSize);
    for (let b = first; b < stop; b++)
      out.push({ startIndex: b * blockSize, endIndex: (b + 1) * blockSize });
    return out;
  };

  return {
    scrollTo(startIndex, endIndex, source = 'scroll') {
      if (disposed) throw new GridConfigError('scrollFetch', 'disposed');
      if (
        !Number.isSafeInteger(startIndex) ||
        startIndex < 0 ||
        !Number.isSafeInteger(endIndex) ||
        endIndex <= startIndex
      )
        throw new GridConfigError(
          'scrollFetch',
          'expected integer startIndex >= 0 and endIndex > startIndex',
        );
      const time = now();
      if (source !== 'scroll') {
        stopTimer();
        last = { start: startIndex, time };
        api.requestWindow(startIndex, endIndex);
        return 'fetched';
      }
      const velocity = last
        ? (Math.abs(startIndex - last.start) / Math.max(time - last.time, 1)) *
          1000
        : 0;
      last = { start: startIndex, time };
      if (debounceMs === 0 || velocity <= threshold) {
        stopTimer();
        api.requestWindow(startIndex, endIndex);
        return 'fetched';
      }
      if (hasTimer) clearTimer(timer);
      pending = { startIndex, endIndex };
      hasTimer = true;
      try {
        options.onFetchSkipped?.({
          startIndex,
          endIndex,
          blockRanges: ranges(startIndex, endIndex),
          reason: 'velocity',
          velocity,
        });
      } catch (error) {
        console.error(error);
      }
      timer = setTimer(() => {
        hasTimer = false;
        const window = pending;
        pending = undefined;
        if (window && !disposed)
          api.requestWindow(window.startIndex, window.endIndex);
      }, debounceMs);
      return 'deferred';
    },
    getPending: () => (pending ? { ...pending } : undefined),
    setDebounceMs(ms) {
      debounceMs = nonNegative('scrollFetchDebounceMs', ms);
    },
    setVelocityThreshold(rows) {
      threshold = nonNegative('scrollVelocityThreshold', rows);
    },
    dispose() {
      disposed = true;
      stopTimer();
    },
  };
}
