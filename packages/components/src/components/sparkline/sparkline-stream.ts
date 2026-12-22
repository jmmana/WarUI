import { readPoints, type WarSparklinePoint } from './sparkline-core.js';
import type { WarSparklineErrorDetail } from './sparkline-types.js';
import type { SparklineHost } from './sparkline-host.js';

/** Executes dispose for WarSparkline. */
export function dispose(host: SparklineHost): void {
  host.release();
}

/** Executes unsubscribe for WarSparkline. @exception default-path */
export function unsubscribe(host: SparklineHost): void {
  host.stopSource?.();
  host.stopSource = undefined;
}

/** Executes resize for WarSparkline. */
export function resize(host: SparklineHost, rect: { width: number; height: number }): void {
  const apply = () => {
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (!width || !height) return;
    host.boxWidth = width;
    host.boxHeight = height;
  };
  clearTimeout(host.resizeTimer);
  if (host.resizeDebounce > 0)
    host.resizeTimer = setTimeout(apply, host.resizeDebounce);
  else apply();
}

/** Executes subscribeSource for WarSparkline. @exception default-path */
export function subscribeSource(host: SparklineHost): void {
  host.unsubscribe();
  const source = host.dataSource;
  if (!source || !host.isConnected) return;
  let active = true;
  const push = (value: unknown) => {
    if (!active) return;
    if (Array.isArray(value) && Array.isArray(value[0])) host.data = value;
    else host.append(value);
  };
  const fail = (error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    host.error = message;
    host.emit<WarSparklineErrorDetail>('data-error', {
      cause: 'source',
      message,
    });
  };
  let stop: (() => void) | undefined;
  if (typeof source === 'function') stop = source(push, fail);
  else if ('subscribe' in source) {
    const handle = source.subscribe({ next: push, error: fail }) as
      (() => void) | { unsubscribe(): void } | undefined;
    stop =
      typeof handle === 'function' ? handle : () => handle?.unsubscribe();
  } else {
    const iterator = source[Symbol.asyncIterator]();
    void (async () => {
      try {
        for (;;) {
          const next = await iterator.next();
          if (!active || next.done) return;
          push(next.value);
        }
      } catch (error) {
        fail(error);
      }
    })();
    stop = () => void iterator.return?.();
  }
  host.stopSource = () => {
    active = false;
    stop?.();
  };
}

/** Executes append for WarSparkline. */
export function append(host: SparklineHost, ...points: unknown[]): void {
  if (host.paused || (host.pauseOnInteract && host.interacting)) {
    host.held.push(...points);
    return;
  }
  host.pending.push(...points);
  if (host.frame) return;
  if (typeof requestAnimationFrame !== 'function' || host.testMode) {
    host.flush();
    return;
  }
  host.frame = requestAnimationFrame(() => host.flush());
}

/** Executes push for WarSparkline. */
export function push(host: SparklineHost, ...points: unknown[]): void {
  host.append(...points);
}

/** Executes flush for WarSparkline. */
export function flush(host: SparklineHost): void {
  host.frame = 0;
  if (!host.pending.length) return;
  const current = Array.isArray(host.data)
    ? (host.data as unknown[])
    : readPoints(host.data).map((p) => p.y);
  let next = current.concat(host.pending);
  host.pending = [];
  if (host.streaming && host.windowSize > 0)
    next = next.slice(-host.windowSize);
  host.data = next;
}

/** Executes resume for WarSparkline. @exception default-path */
export function resume(host: SparklineHost): void {
  if (host.paused || (host.pauseOnInteract && host.interacting)) return;
  if (!host.held.length) return;
  const held = host.held;
  host.held = [];
  host.append(...held);
}

/** Computes shownPoints for WarSparkline. */
export function shownPoints(host: SparklineHost): WarSparklinePoint[] {
  return host.model[0]?.all ?? [];
}

/** Computes count for WarSparkline. */
export function count(host: SparklineHost): number {
  return Math.max(0, ...host.model.map((s) => s.points.length));
}
