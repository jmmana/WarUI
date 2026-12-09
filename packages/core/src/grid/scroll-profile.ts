import { GridConfigError } from './create-grid.js';
import { summarize } from './sample-stats.js';

export const scrollPatterns = [
  'vertical',
  'horizontal',
  'diagonal',
  'jump',
] as const;
export type ScrollPattern = (typeof scrollPatterns)[number];

/** Long tasks at or above this duration (ms) are counted. */
export const longTaskThresholdMs = 50;

export interface ScrollDriver {
  readonly maxTop: number;
  readonly maxLeft: number;
  setScroll(top: number, left: number): void;
}

export interface ScrollPositionParams {
  readonly pattern: ScrollPattern;
  /** Elapsed time in milliseconds. */
  readonly elapsedMs: number;
  /** Pixels per second of constant-speed patterns. */
  readonly pixelsPerSecond: number;
  readonly maxTop: number;
  readonly maxLeft: number;
  /** Interval between jumps of the 'jump' pattern. Defaults to 250. */
  readonly jumpIntervalMs?: number;
}

const triangle = (distance: number, max: number): number => {
  if (!(max > 0)) return 0;
  const p = distance % (2 * max);
  return p <= max ? p : 2 * max - p;
};

/**
 * Pure scroll script. Position depends only on elapsed time, so a run is
 * deterministic. Constant-speed patterns reverse at the end of the content.
 */
export function computeScrollPosition(p: ScrollPositionParams): {
  top: number;
  left: number;
} {
  const distance = (p.pixelsPerSecond * p.elapsedMs) / 1000;
  switch (p.pattern) {
    case 'vertical':
      return { top: triangle(distance, p.maxTop), left: 0 };
    case 'horizontal':
      return { top: 0, left: triangle(distance, p.maxLeft) };
    case 'diagonal':
      return {
        top: triangle(distance, p.maxTop),
        left: triangle(distance, p.maxLeft),
      };
    case 'jump': {
      const index = Math.floor(p.elapsedMs / (p.jumpIntervalMs ?? 250));
      const h = Math.imul(index + 1, 2654435761) >>> 0;
      const h2 = Math.imul(index + 7, 2246822519) >>> 0;
      return {
        top: ((h % 1000) / 1000) * Math.max(0, p.maxTop),
        left: ((h2 % 1000) / 1000) * Math.max(0, p.maxLeft),
      };
    }
  }
}

export interface FrameHistogramBin {
  readonly fromMs: number;
  /** Exclusive upper bound; Infinity for the last bin. */
  readonly toMs: number;
  readonly count: number;
}

/** Bins of half a budget each, the last bin is open-ended. Counts sum to the frame count. */
export function buildFrameHistogram(
  frames: readonly number[],
  frameBudgetMs: number,
  binCount = 8,
): readonly FrameHistogramBin[] {
  const width = frameBudgetMs / 2;
  const counts = new Array<number>(binCount).fill(0);
  for (const d of frames) {
    const i = Math.min(binCount - 1, Math.max(0, Math.floor(d / width)));
    counts[i] = (counts[i] ?? 0) + 1;
  }
  return counts.map((count, i) => ({
    fromMs: i * width,
    toMs: i === binCount - 1 ? Infinity : (i + 1) * width,
    count,
  }));
}

export type ScrollProfileStatus = 'complete' | 'stopped' | 'cancelled';
export type ScrollInvalidReason = 'hidden-tab';

export interface ScrollProfileResult {
  readonly status: ScrollProfileStatus;
  /** False when the run cannot be trusted, for example the tab was hidden. */
  readonly valid: boolean;
  readonly invalidReason?: ScrollInvalidReason;
  readonly pattern: ScrollPattern;
  readonly frameBudgetMs: number;
  readonly frameSamples: readonly number[];
  readonly frameCount: number;
  readonly p50: number | undefined;
  readonly p95: number | undefined;
  readonly percentOverBudget: number;
  readonly histogram: readonly FrameHistogramBin[];
  /** Durations of long tasks, or null when the browser does not expose them. */
  readonly longTaskSamples: readonly number[] | null;
  readonly longTaskCount: number | null;
  readonly longTaskAvailable: boolean;
  /** Detected display refresh rate in Hz, from the median frame interval. */
  readonly refreshRateHz: number | null;
  /** True when the detected refresh rate differs clearly from the budget rate. */
  readonly refreshMismatch: boolean;
  readonly durationMs: number;
  readonly scripted: true;
}

export interface LongTaskObserverLike {
  start(onTask: (durationMs: number) => void): void;
  stop(): void;
}

export interface ScrollProfilerOptions {
  readonly driver: ScrollDriver;
  /** Defaults to 'vertical'. */
  readonly scrollPattern?: ScrollPattern;
  /** Pixels per row, to convert the speed. Defaults to 32. */
  readonly rowHeight?: number;
  /** Rows per second. Defaults to 60. */
  readonly speedRowsPerSecond?: number;
  /** Budget in ms. Defaults to 1000 / 60. */
  readonly frameBudgetMs?: number;
  /** Run length in ms. Defaults to 5000. */
  readonly durationMs?: number;
  readonly prefersReducedMotion?: () => boolean;
  /** Must resolve true before a scripted run starts when reduced motion is preferred. */
  readonly confirmReducedMotion?: () => Promise<boolean> | boolean;
  readonly isHidden?: () => boolean;
  readonly now?: () => number;
  readonly requestFrame?: (cb: () => void) => unknown;
  readonly cancelFrame?: (handle: unknown) => void;
  /** Undefined means detect PerformanceObserver; null means unavailable. */
  readonly longTaskObserver?: LongTaskObserverLike | null;
  readonly onFrame?: (durationMs: number, count: number) => void;
}

export interface ScrollProfiler {
  run(): Promise<ScrollProfileResult>;
  /** Ends the run early and keeps the samples collected so far. */
  stop(): void;
  isRunning(): boolean;
}

function defaultLongTaskObserver(): LongTaskObserverLike | null {
  if (typeof PerformanceObserver === 'undefined') return null;
  const types = (
    PerformanceObserver as unknown as { supportedEntryTypes?: string[] }
  ).supportedEntryTypes;
  if (!types?.includes('longtask')) return null;
  let observer: PerformanceObserver | undefined;
  return {
    start(onTask) {
      observer = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) onTask(e.duration);
      });
      observer.observe({ entryTypes: ['longtask'] });
    },
    stop() {
      observer?.disconnect();
    },
  };
}

export function createScrollProfiler(
  options: ScrollProfilerOptions,
): ScrollProfiler {
  const pattern = options.scrollPattern ?? 'vertical';
  if (!scrollPatterns.includes(pattern))
    throw new GridConfigError(
      'scrollPattern',
      'expected vertical, horizontal, diagonal or jump',
    );
  const speed = options.speedRowsPerSecond ?? 60;
  if (!(speed > 0))
    throw new GridConfigError(
      'speedRowsPerSecond',
      'expected a positive number',
    );
  const rowHeight = options.rowHeight ?? 32;
  const budget = options.frameBudgetMs ?? 1000 / 60;
  if (!(budget > 0))
    throw new GridConfigError('frameBudgetMs', 'expected a positive number');
  const duration = options.durationMs ?? 5000;
  if (!(duration > 0))
    throw new GridConfigError('durationMs', 'expected a positive number');
  const now = options.now ?? (() => performance.now());
  const request =
    options.requestFrame ??
    ((cb: () => void) =>
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(cb)
        : setTimeout(cb, 16));
  const cancel =
    options.cancelFrame ??
    ((h: unknown) =>
      typeof cancelAnimationFrame === 'function'
        ? cancelAnimationFrame(h as number)
        : clearTimeout(h as ReturnType<typeof setTimeout>));
  const hidden =
    options.isHidden ??
    (() => typeof document !== 'undefined' && document.hidden === true);
  let running = false;
  let stopRequested = false;
  let finish: (() => void) | undefined;

  const build = (
    status: ScrollProfileStatus,
    frames: number[],
    tasks: number[] | null,
    elapsed: number,
    invalid: boolean,
  ): ScrollProfileResult => {
    const s = summarize(frames);
    const over = frames.filter((d) => d > budget).length;
    const sorted = [...frames].sort((a, b) => a - b);
    const median = sorted.length
      ? (sorted[Math.floor(sorted.length / 2)] as number)
      : 0;
    const hz = median > 0 ? Math.round(1000 / median) : null;
    const budgetHz = 1000 / budget;
    return {
      status,
      valid: !invalid && status !== 'cancelled',
      ...(invalid && { invalidReason: 'hidden-tab' as const }),
      pattern,
      frameBudgetMs: budget,
      frameSamples: frames,
      frameCount: frames.length,
      p50: s.p50,
      p95: s.p95,
      percentOverBudget: frames.length ? (over / frames.length) * 100 : 0,
      histogram: buildFrameHistogram(frames, budget),
      longTaskSamples: tasks,
      longTaskCount: tasks ? tasks.length : null,
      longTaskAvailable: tasks !== null,
      refreshRateHz: hz,
      refreshMismatch: hz !== null && Math.abs(hz - budgetHz) / budgetHz > 0.15,
      durationMs: elapsed,
      scripted: true,
    };
  };

  return {
    isRunning: () => running,
    stop() {
      stopRequested = true;
      finish?.();
    },
    async run() {
      if (running)
        throw new GridConfigError('scrollProfile', 'a run is already active');
      running = true;
      stopRequested = false;
      try {
        if (options.prefersReducedMotion?.()) {
          const ok = (await options.confirmReducedMotion?.()) === true;
          if (!ok) return build('cancelled', [], null, 0, false);
        }
        if (stopRequested) return build('stopped', [], null, 0, false);
        const observer =
          options.longTaskObserver === undefined
            ? defaultLongTaskObserver()
            : options.longTaskObserver;
        const tasks: number[] | null = observer ? [] : null;
        observer?.start((d) => {
          if (d >= longTaskThresholdMs) tasks?.push(d);
        });
        const frames: number[] = [];
        let invalid = false;
        const start = now();
        let last = start;
        const params = {
          pattern,
          pixelsPerSecond: speed * rowHeight,
          maxTop: options.driver.maxTop,
          maxLeft: options.driver.maxLeft,
        };
        return await new Promise<ScrollProfileResult>((resolve) => {
          let handle: unknown;
          let done = false;
          const end = (status: ScrollProfileStatus) => {
            if (done) return;
            done = true;
            if (handle !== undefined) cancel(handle);
            observer?.stop();
            resolve(build(status, frames, tasks, now() - start, invalid));
          };
          finish = () => end('stopped');
          const frame = () => {
            if (done) return;
            const t = now();
            if (hidden()) invalid = true;
            const elapsed = t - start;
            if (elapsed >= duration) return end('complete');
            const pos = computeScrollPosition({
              ...params,
              elapsedMs: elapsed,
            });
            options.driver.setScroll(pos.top, pos.left);
            const d = t - last;
            last = t;
            if (frames.length > 0 || elapsed > 0) {
              if (elapsed > 0) {
                frames.push(d);
                options.onFrame?.(d, frames.length);
              }
            }
            handle = request(frame);
          };
          handle = request(frame);
        });
      } finally {
        running = false;
        finish = undefined;
      }
    },
  };
}

/** Convenience wrapper: creates a profiler and runs it once. */
export function scrollProfile(
  options: ScrollProfilerOptions,
): Promise<ScrollProfileResult> {
  return createScrollProfiler(options).run();
}
