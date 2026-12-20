import { type LargeDataOptions, type WarCopyDataSummary, getSummarizeLargeData, type WarCopySamplingMethod } from './copy-perf-tracker.js';

/** Summarises a multi-line or very long string using the same accuracy rules. */
export function getSummarizeLargeText(
  text: string,
  options: LargeDataOptions,
): { text: string; summary: WarCopyDataSummary } {
  if (!text) {
    return applySummarizeLargeTextForSummarizeLargeText(options);
  }
  const lines = text.split(/\r?\n/);
  if (lines.length > 1) {
    const { items, summary } = getSummarizeLargeData(lines, options);
    return { text: items.join('\n'), summary };
  }
  const maxPoints =
    Number.isFinite(options.maxPoints) && options.maxPoints > 0
      ? Math.floor(options.maxPoints)
      : 0;
  const method: WarCopySamplingMethod =
    options.windowing && options.sampling === 'none'
      ? 'window'
      : options.sampling;
  if (maxPoints === 0 || text.length <= maxPoints || method === 'none') {
    return {
      text,
      summary: {
        totalPoints: text.length,
        keptPoints: text.length,
        hiddenPoints: 0,
        method,
        summarized: false,
        summaryText: '',
        windowStart: 0,
        windowSize: text.length,
      },
    };
  }
  const { out, hiddenPoints, start }: { out: string; hiddenPoints: number; start: number; } = computeStartForSummarizeLargeText(text, options, method, maxPoints);
  return {
    text: out,
    summary: {
      totalPoints: text.length,
      keptPoints: out.length,
      hiddenPoints,
      method,
      summarized: hiddenPoints > 0,
      summaryText: `Showing ${out.length} of ${text.length} characters (${hiddenPoints} hidden via ${method})`,
      windowStart: method === 'window' ? start : 0,
      windowSize: out.length,
    },
  };
}


// ---- F03: Incremental updates -----------------------------------------------

export interface WarCopyUpdatePatch {
  value?: string;
  label?: string;
  hint?: string;
  values?: readonly unknown[];
  rows?: readonly unknown[][];
  loading?: boolean;
  invalid?: boolean;
  partial?: boolean;
}


// ---- F04: Resource tracking and cleanup -------------------------------------

export class CopyResourceRegistry {
  private readonly cleanups = new Set<() => void>();

  track(cleanup: () => void): () => void {
    this.cleanups.add(cleanup);
    return () => {
      if (this.cleanups.delete(cleanup)) {
        cleanup();
      }
    };
  }

  get count(): number {
    return this.cleanups.size;
  }

  disposeAll(): void {
    for (const cleanup of [...this.cleanups]) {
      this.cleanups.delete(cleanup);
      try {
        cleanup();
      } catch {
        // cleanup must never throw during disconnect/destroy
      }
    }
  }
}


// ---- F05 & F09: Shared observers --------------------------------------------

export interface WarCopyObserverStats {
  resizeSubscribers: number;
  intersectionSubscribers: number;
  resizeObserverCount: number;
  intersectionObserverCount: number;
}


export interface WarCopyResizeDetail {
  width: number;
  height: number;
  compact: boolean;
}


type ResizeCallback = (size: { width: number; height: number }) => void;

type IntersectionCallback = (visible: boolean) => void;


export class SharedObserverPools {
  private resizeObserver: ResizeObserver | undefined;
  private readonly resizeCallbacks = new Map<Element, ResizeCallback>();

  private intersectionObserver: IntersectionObserver | undefined;
  private readonly intersectionCallbacks = new Map<
    Element,
    IntersectionCallback
  >();

  observeResize(element: Element, callback: ResizeCallback): () => void {
    this.resizeCallbacks.set(element, callback);
    if (!this.resizeObserver && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const cb = this.resizeCallbacks.get(entry.target);
          if (!cb) continue;
          const width = entry.contentRect?.width ?? 0;
          const height = entry.contentRect?.height ?? 0;
          cb({ width, height });
        }
      });
    }
    this.resizeObserver?.observe(element);
    return () => {
      this.resizeCallbacks.delete(element);
      this.resizeObserver?.unobserve(element);
      if (this.resizeCallbacks.size === 0) {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
      }
    };
  }

  observeIntersection(
    element: Element,
    callback: IntersectionCallback,
  ): () => void {
    this.intersectionCallbacks.set(element, callback);
    if (
      !this.intersectionObserver &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const cb = this.intersectionCallbacks.get(entry.target);
          cb?.(entry.isIntersecting);
        }
      });
    } else if (typeof IntersectionObserver === 'undefined') {
      callback(true);
    }
    this.intersectionObserver?.observe(element);
    return () => {
      this.intersectionCallbacks.delete(element);
      this.intersectionObserver?.unobserve(element);
      if (this.intersectionCallbacks.size === 0) {
        this.intersectionObserver?.disconnect();
        this.intersectionObserver = undefined;
      }
    };
  }

  stats(): WarCopyObserverStats {
    return {
      resizeSubscribers: this.resizeCallbacks.size,
      intersectionSubscribers: this.intersectionCallbacks.size,
      resizeObserverCount: this.resizeObserver ? 1 : 0,
      intersectionObserverCount: this.intersectionObserver ? 1 : 0,
    };
  }
}

/** Applies summarize large text for summarize large text for summarizeLargeText. */
function applySummarizeLargeTextForSummarizeLargeText(options: LargeDataOptions): { text: string; summary: WarCopyDataSummary; } {
  return {
    text: '',
    summary: {
      totalPoints: 0,
      keptPoints: 0,
      hiddenPoints: 0,
      method: options.sampling,
      summarized: false,
      summaryText: '',
      windowStart: 0,
      windowSize: 0,
    },
  };
}

/** Computes start for summarize large text for summarizeLargeText. */
function computeStartForSummarizeLargeText(text: string, options: LargeDataOptions, method: string, maxPoints: number) {
  const start = Math.max(
    0,
    Math.min(text.length, Math.floor(options.windowStart ?? 0))
  );
  let out: string;
  if (method === 'window') {
    out = text.slice(start, start + maxPoints);
  } else if (method === 'head-tail') {
    const head = Math.ceil(maxPoints / 2);
    const tail = Math.floor(maxPoints / 2);
    out = `${text.slice(0, head)}${tail > 0 ? text.slice(text.length - tail) : ''}`;
  } else {
    const chars: string[] = [];
    if (maxPoints === 1) {
      chars.push(text[0]!);
    } else {
      const step = (text.length - 1) / (maxPoints - 1);
      for (let i = 0; i < maxPoints; i += 1) {
        chars.push(text[Math.min(text.length - 1, Math.round(i * step))]!);
      }
    }
    out = chars.join('');
  }
  const hiddenPoints = Math.max(0, text.length - out.length);
  return { out, hiddenPoints, start };
}
