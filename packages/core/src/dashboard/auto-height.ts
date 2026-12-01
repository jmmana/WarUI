import { spanSize } from './row-height.js';

const epsilon = 1e-9;

export interface AutoHeightGeometry {
  rowHeight: number;
  gapY: number;
}

export interface AutoHeightConstraints {
  minH?: number;
  maxH?: number;
}

export interface AutoHeightResult {
  h: number;
  /** True when the content is taller than maxH rows, so the item must scroll. */
  overflow: boolean;
}

/**
 * Smallest integer h whose pixel height `h*rowHeight + (h-1)*gapY` is at
 * least the content height, clamped to minH/maxH. A missing, negative or
 * non-finite content height counts as 0.
 */
export function computeAutoHeight(
  contentHeight: number,
  geometry: AutoHeightGeometry,
  constraints: AutoHeightConstraints = {},
): AutoHeightResult {
  const { rowHeight, gapY } = geometry;
  if (!(rowHeight > 0) || !(rowHeight + gapY > 0)) {
    throw new RangeError('rowHeight must be positive');
  }
  const content =
    Number.isFinite(contentHeight) && contentHeight > 0 ? contentHeight : 0;
  const raw = Math.max(1, Math.ceil((content + gapY) / (rowHeight + gapY) - epsilon));
  const lower = Math.max(1, constraints.minH ?? 1);
  const h = Math.max(lower, Math.min(constraints.maxH ?? Infinity, raw));
  return { h, overflow: raw > h && content > spanSize(h, rowHeight, gapY) };
}

export interface AutoHeightItem extends AutoHeightConstraints {
  id: string;
  h: number;
  autoHeight?: boolean;
}

/** Payload of `itemMeasured`. */
export interface ItemMeasuredEvent {
  id: string;
  contentHeight: number;
  h: number;
}

export interface AutoHeightChange {
  id: string;
  h: number;
  overflow: boolean;
}

export type Schedule = (run: () => void, delay: number) => () => void;

export interface AutoHeightControllerOptions {
  geometry: () => AutoHeightGeometry;
  /** Called once per batch with every item whose h changed. */
  onResolve: (changes: readonly AutoHeightChange[]) => void;
  /** Called for every processed measurement, before `onResolve`. */
  onMeasured?: (event: ItemMeasuredEvent) => void;
  /**
   * Reads the current content height for `remeasure`. Return `undefined` or
   * `null` when it cannot be measured (server rendering, display:none).
   */
  measureContent?: (id: string) => number | null | undefined;
  /** Debounce in milliseconds. Default 0 (one microtask). */
  debounce?: number;
  schedule?: Schedule;
}

interface State extends AutoHeightConstraints {
  h: number;
  autoHeight: boolean;
  overflow: boolean;
  lastContent?: number;
}

const defaultSchedule: Schedule = (run, delay) => {
  if (delay <= 0) {
    let live = true;
    void Promise.resolve().then(() => {
      if (live) run();
    });
    return () => {
      live = false;
    };
  }
  const timer = setTimeout(run, delay);
  return () => clearTimeout(timer);
};

/**
 * Framework-free auto-height lifecycle. The host feeds it content heights
 * (typically from a ResizeObserver on the inner content element, never on the
 * item box) and applies the batched changes.
 *
 * Loop prevention: measurements received while `onMeasured`/`onResolve` run
 * are ignored, and a measurement within 0.5px of the last processed (or
 * pending) value is dropped, so a resize caused by the engine's own h change
 * does not re-trigger resolution.
 */
export function createAutoHeightController(options: AutoHeightControllerOptions) {
  const items = new Map<string, State>();
  const pending = new Map<string, number>();
  const schedule = options.schedule ?? defaultSchedule;
  let debounce = options.debounce ?? 0;
  let cancel: (() => void) | undefined;
  let applying = false;
  let disposed = false;

  function flush(): void {
    cancel = undefined;
    if (disposed) return;
    const events: ItemMeasuredEvent[] = [];
    const changes: AutoHeightChange[] = [];
    for (const [id, contentHeight] of pending) {
      const item = items.get(id);
      if (!item?.autoHeight) continue;
      const { h, overflow } = computeAutoHeight(contentHeight, options.geometry(), item);
      item.lastContent = contentHeight;
      item.overflow = overflow;
      events.push({ id, contentHeight, h });
      if (h !== item.h) {
        item.h = h;
        changes.push({ id, h, overflow });
      }
    }
    pending.clear();
    applying = true;
    try {
      for (const event of events) options.onMeasured?.(event);
      if (changes.length) options.onResolve(changes);
    } finally {
      applying = false;
    }
  }

  function queue(id: string, contentHeight: number): void {
    pending.set(id, contentHeight);
    cancel?.();
    cancel = schedule(flush, debounce);
  }

  return {
    register(item: AutoHeightItem): void {
      const { id, ...rest } = item;
      items.set(id, {
        h: rest.h,
        autoHeight: rest.autoHeight ?? false,
        overflow: false,
        ...(rest.minH !== undefined && { minH: rest.minH }),
        ...(rest.maxH !== undefined && { maxH: rest.maxH }),
      });
      pending.delete(id);
    },
    unregister(id: string): void {
      items.delete(id);
      pending.delete(id);
    },
    getItem(id: string): { h: number; overflow: boolean } | undefined {
      const item = items.get(id);
      return item && { h: item.h, overflow: item.overflow };
    },
    setDebounce(ms: number): void {
      debounce = Math.max(0, ms);
    },
    /** Queues a content height. Ignored when hidden/unmeasurable or engine-induced. */
    measure(id: string, contentHeight: number | null | undefined): void {
      if (disposed || applying) return;
      const item = items.get(id);
      if (!item?.autoHeight) return;
      if (
        contentHeight === null ||
        contentHeight === undefined ||
        !Number.isFinite(contentHeight) ||
        contentHeight < 0
      ) {
        return;
      }
      const known = pending.get(id) ?? item.lastContent;
      if (known !== undefined && Math.abs(known - contentHeight) < 0.5) return;
      queue(id, contentHeight);
    },
    /** Measures one item again, even if its content height looks unchanged. */
    remeasure(id: string): void {
      if (disposed || applying) return;
      const item = items.get(id);
      if (!item?.autoHeight) return;
      const contentHeight = options.measureContent?.(id);
      if (
        contentHeight === null ||
        contentHeight === undefined ||
        !Number.isFinite(contentHeight) ||
        contentHeight < 0
      ) {
        return;
      }
      queue(id, contentHeight);
    },
    /** Resolves pending measurements now. */
    flush(): void {
      cancel?.();
      flush();
    },
    dispose(): void {
      disposed = true;
      cancel?.();
      cancel = undefined;
      pending.clear();
      items.clear();
    },
  };
}

export type AutoHeightController = ReturnType<typeof createAutoHeightController>;