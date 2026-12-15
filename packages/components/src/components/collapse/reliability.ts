/** Performance, reliability and test helpers for WarCollapse. Everything runs locally; nothing is ever sent anywhere. */

import {
  createManualClock,
  createObserverHubs,
  type DataReport,
  type DataStateName,
  type FeatureLoadState,
  type FrameReport,
  mulberry32,
} from '../../base/reliability-kit.js';
// ---------------------------------------------------------------- frame budget

export {
  classifyData,
  FrameMeter,
  LazyFeature,
} from '../../base/reliability-kit.js';

export type WarCollapseFrameReport = FrameReport;
export type WarCollapseFeatureState = FeatureLoadState;
export type WarCollapseDataState = DataStateName;
export type WarCollapseDataReport = DataReport;

const hubs = createObserverHubs();

/** Count of observers created and still in use, for cost readouts. One per window, never one per element. */
export const sharedObserverCount = hubs.sharedObserverCount;

/** Observe the size of an element through one observer shared by the whole window. Reports only real size changes. */
export const observeResize = hubs.observeResize;

/** Calls back once the element first becomes visible, through one observer shared by the window. */
export const observeVisible = hubs.observeVisible;

// ----------------------------------------------------------------- large data

export type WarCollapseLimitMethod = 'windowing' | 'sampling' | 'aggregate';

export interface WarCollapseAggregate {
  aggregate: true;
  from: number;
  to: number;
  count: number;
}

export interface WarCollapseLimited<T> {
  items: (T | WarCollapseAggregate)[];
  total: number;
  shown: number;
  hidden: number;
  method: WarCollapseLimitMethod;
  /** True when some entries stand for several originals (sampling and aggregation). */
  summarized: boolean;
  /** What the method does to accuracy, in words for the interface. */
  accuracy: string;
}

const accuracyNotes: Record<WarCollapseLimitMethod, string> = {
  windowing:
    'Exact: only the entries in the window are shown, none are changed.',
  sampling:
    'Approximate: evenly spaced entries are shown; the first and last are always kept.',
  aggregate:
    'Summarised: each bucket stands for a range of entries and shows their count.',
};

/** Reduces a long list to at most `maxPoints` entries and reports what is hidden. Never mutates its input. */
export function limitItems<T>(
  data: readonly T[] | null | undefined,
  {
    maxPoints = 100,
    method = 'windowing',
    start = 0,
  }: {
    maxPoints?: number;
    method?: WarCollapseLimitMethod;
    start?: number;
  } = {},
): WarCollapseLimited<T> {
  const list = Array.isArray(data) ? (data as readonly T[]) : [];
  const total = list.length;
  const max = Number.isFinite(maxPoints)
    ? Math.min(Math.max(Math.floor(maxPoints), 1), 100_000)
    : 100;
  const chosen: WarCollapseLimitMethod =
    method === 'sampling' || method === 'aggregate' ? method : 'windowing';
  const base = { total, method: chosen, accuracy: accuracyNotes[chosen] };
  if (total <= max) {
    return {
      ...base,
      items: [...list],
      shown: total,
      hidden: 0,
      summarized: false,
    };
  }
  if (chosen === 'windowing') {
    const from = Math.min(
      Math.max(Math.floor(Number.isFinite(start) ? start : 0), 0),
      total - max,
    );
    const items = list.slice(from, from + max);
    return {
      ...base,
      items,
      shown: items.length,
      hidden: total - items.length,
      summarized: false,
    };
  }
  if (chosen === 'sampling') {
    const items: T[] = [];
    for (let at = 0; at < max; at += 1) {
      const index = max === 1 ? 0 : Math.round((at * (total - 1)) / (max - 1));
      items.push(list[index] as T);
    }
    return {
      ...base,
      items,
      shown: items.length,
      hidden: total - items.length,
      summarized: true,
    };
  }
  const size = Math.ceil(total / max);
  const items: WarCollapseAggregate[] = [];
  for (let from = 0; from < total; from += size) {
    const to = Math.min(from + size, total) - 1;
    items.push({ aggregate: true, from, to, count: to - from + 1 });
  }
  return {
    ...base,
    items,
    shown: items.length,
    hidden: total - items.length,
    summarized: true,
  };
}

// ----------------------------------------------------------- incremental feed

export interface WarCollapseFeedRow {
  id: string;
  label: string;
  open?: boolean;
  content?: string;
}

export interface WarCollapseFeedStats {
  created: number;
  updated: number;
  removed: number;
  unchanged: number;
}

interface FeedTarget extends HTMLElement {
  label: string;
  open: boolean | undefined;
  animation: string;
}

/** Keeps a container of collapses in step with a list of rows, touching only what changed. */
export class CollapseFeed {
  private readonly elements = new Map<string, FeedTarget>();
  private readonly texts = new Map<string, string>();
  private queued: readonly WarCollapseFeedRow[] | undefined;
  private halted = false;
  animate: boolean;
  private readonly tagName: string;
  readonly totals: WarCollapseFeedStats = {
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
  };

  constructor(
    private readonly container: HTMLElement,
    {
      animate = true,
      tag = 'war-collapse',
    }: { animate?: boolean; tag?: string } = {},
  ) {
    this.animate = animate;
    this.tagName = tag;
  }

  get paused(): boolean {
    return this.halted;
  }

  /** Stop applying changes. The latest rows are kept and applied on resume. */
  pause(): void {
    this.halted = true;
  }

  resume(): WarCollapseFeedStats {
    this.halted = false;
    const rows = this.queued;
    this.queued = undefined;
    return rows
      ? this.update(rows)
      : { created: 0, updated: 0, removed: 0, unchanged: 0 };
  }

  update(rows: readonly WarCollapseFeedRow[]): WarCollapseFeedStats {
    const stats: WarCollapseFeedStats = {
      created: 0,
      updated: 0,
      removed: 0,
      unchanged: 0,
    };
    if (this.halted) {
      this.queued = rows;
      return stats;
    }
    const seen = new Set<string>();
    let previous: Element | null = null;
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || seen.has(row.id)) continue;
      seen.add(row.id);
      let element = this.elements.get(row.id);
      let changed = false;
      if (!element) {
        element = this.container.ownerDocument.createElement(
          this.tagName,
        ) as FeedTarget;
        this.elements.set(row.id, element);
        stats.created += 1;
        changed = true;
      }
      if (element.label !== row.label) {
        element.label = row.label;
        changed = true;
      }
      if (row.open !== undefined && element.open !== row.open) {
        element.open = row.open;
        changed = true;
      }
      const wanted = this.animate ? 'height' : 'none';
      if (element.animation !== wanted) element.animation = wanted;
      const text = row.content ?? '';
      if (this.texts.get(row.id) !== text) {
        element.textContent = text;
        this.texts.set(row.id, text);
        changed = true;
      }
      const expected: Element | null = previous
        ? previous.nextElementSibling
        : this.container.firstElementChild;
      if (element.parentElement !== this.container || expected !== element) {
        this.container.insertBefore(element, expected);
      }
      previous = element;
      if (changed && stats.created === 0) stats.updated += 1;
      else if (!changed) stats.unchanged += 1;
    }
    for (const [id, element] of this.elements) {
      if (seen.has(id)) continue;
      element.remove();
      this.elements.delete(id);
      this.texts.delete(id);
      stats.removed += 1;
    }
    for (const key of Object.keys(stats) as (keyof WarCollapseFeedStats)[])
      this.totals[key] += stats[key];
    return stats;
  }

  destroy(): void {
    for (const element of this.elements.values()) element.remove();
    this.elements.clear();
    this.texts.clear();
    this.queued = undefined;
  }
}

// ------------------------------------------------------------ shared observers

// -------------------------------------------------------------- lazy features

// ------------------------------------------------------------ data state

// ---------------------------------------------------------------- fake time

export interface WarCollapseClock {
  now(): number;
  setTimeout(callback: () => void, delay?: number): number;
  clearTimeout(handle: number | undefined): void;
}

export const systemClock: WarCollapseClock = {
  now: () => Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};

export interface WarCollapseFakeClock extends WarCollapseClock {
  tick(ms: number): void;
  pending(): number;
}

/** A clock that only moves when told to, for repeatable tests of delays. */
export function createFakeClock(start = 0): WarCollapseFakeClock {
  const clock = createManualClock(start);
  return {
    now: clock.now,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    tick: clock.tick,
    pending: () => clock.pending,
  };
}

// ----------------------------------------------------- reference states, seeds

export interface WarCollapseReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, string | boolean | number>>;
}

/** States for screenshot and accessibility checks. */
export const collapseReferenceStates: readonly WarCollapseReferenceState[] =
  Object.freeze<WarCollapseReferenceState[]>([
    {
      id: 'closed',
      description: 'Closed, default',
      props: { label: 'Closed' },
    },
    { id: 'open', description: 'Open', props: { label: 'Open', open: true } },
    {
      id: 'disabled',
      description: 'Disabled with a reason',
      props: {
        label: 'Disabled',
        disabled: true,
        'disabled-reason': 'Not available',
      },
    },
    {
      id: 'loading',
      description: 'Open and loading',
      props: { label: 'Loading', open: true, loading: true },
    },
    {
      id: 'invalid',
      description: 'Open with invalid values',
      props: { label: 'Invalid', open: true, invalid: true },
    },
    {
      id: 'tone-danger',
      description: 'Danger tone',
      props: { label: 'Danger', tone: 'danger', open: true },
    },
    {
      id: 'compact',
      description: 'Compact density',
      props: { label: 'Compact', density: 'compact', open: true },
    },
    {
      id: 'long-label',
      description: 'Very long label',
      props: {
        label:
          'A very long label that has to wrap or shorten on narrow containers',
        open: true,
      },
    },
  ]);

/** Small deterministic generator, so a failing seed replays the same sequence. */
export function seededRandom(seed: number): () => number {
  return mulberry32(seed, true);
}

/** Picks `count` reference states for a seed. The same seed always gives the same list. */
export function seededStates(
  seed: number,
  count = 4,
): WarCollapseReferenceState[] {
  const random = seededRandom(seed);
  return Array.from(
    { length: Math.min(Math.max(Math.floor(count), 0), 50) },
    () =>
      collapseReferenceStates[
        Math.floor(random() * collapseReferenceStates.length)
      ] as WarCollapseReferenceState,
  );
}

export interface WarCollapseDiagnostics {
  enabled: boolean;
  renders: number;
  updateMs: WarCollapseFrameReport;
  warnings: string[];
  events: number;
}

/** Plain text summary of the diagnostics; shown only in the local panel. */
export function formatDiagnostics(report: WarCollapseDiagnostics): string {
  if (!report.enabled) return 'Diagnostics are off.';
  return [
    `renders: ${report.renders}`,
    `update p95: ${report.updateMs.p95.toFixed(2)} ms (budget ${report.updateMs.budget} ms)`,
    `events: ${report.events}`,
    ...report.warnings.map((warning) => `warning: ${warning}`),
  ].join('\n');
}
