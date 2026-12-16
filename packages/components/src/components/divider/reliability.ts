/** Performance, reliability and test helpers for WarDivider. Everything runs locally; nothing is ever sent anywhere. */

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

export type WarDividerFrameReport = FrameReport;
export type WarDividerFeatureState = FeatureLoadState;
export type WarDividerDataState = DataStateName;
export type WarDividerDataReport = DataReport;

const hubs = createObserverHubs();

/** Count of observers created and still in use, for cost readouts. One per window, never one per element. */
export const sharedObserverCount = hubs.sharedObserverCount;

/** Observe the size of an element through one observer shared by the whole window. Reports only real size changes. */
export const observeResize = hubs.observeResize;

/** Calls back once the element first becomes visible, through one observer shared by the window. */
export const observeVisible = hubs.observeVisible;

// ----------------------------------------------------------------- large data

export type WarDividerLimitMethod = 'windowing' | 'sampling' | 'aggregate';

export interface WarDividerAggregate {
  aggregate: true;
  from: number;
  to: number;
  count: number;
}

export interface WarDividerLimited<T> {
  items: (T | WarDividerAggregate)[];
  total: number;
  shown: number;
  hidden: number;
  method: WarDividerLimitMethod;
  /** True when some entries stand for several originals (sampling and aggregation). */
  summarized: boolean;
  /** What the method does to accuracy, in words for the interface. */
  accuracy: string;
}

const accuracyNotes: Record<WarDividerLimitMethod, string> = {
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
    method?: WarDividerLimitMethod;
    start?: number;
  } = {},
): WarDividerLimited<T> {
  const list = Array.isArray(data) ? (data as readonly T[]) : [];
  const total = list.length;
  const max = Number.isFinite(maxPoints)
    ? Math.min(Math.max(Math.floor(maxPoints), 1), 100_000)
    : 100;
  const chosen: WarDividerLimitMethod =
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
  const items: WarDividerAggregate[] = [];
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

export interface WarDividerFeedRow {
  id: string;
  label: string;
  tone?: string;
  content?: string;
}

export interface WarDividerFeedStats {
  created: number;
  updated: number;
  removed: number;
  unchanged: number;
}

interface FeedTarget extends HTMLElement {
  label: string;
  tone: string | undefined;
  animateUpdates: boolean;
}

/** Keeps a container of dividers in step with a list of rows, touching only what changed. */
export class DividerFeed {
  private readonly elements = new Map<string, FeedTarget>();
  private readonly texts = new Map<string, string>();
  private queued: readonly WarDividerFeedRow[] | undefined;
  private halted = false;
  animate: boolean;
  private readonly tagName: string;
  readonly totals: WarDividerFeedStats = {
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
  };

  constructor(
    private readonly container: HTMLElement,
    {
      animate = true,
      tag = 'war-divider',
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

  resume(): WarDividerFeedStats {
    this.halted = false;
    const rows = this.queued;
    this.queued = undefined;
    return rows
      ? this.update(rows)
      : { created: 0, updated: 0, removed: 0, unchanged: 0 };
  }

  update(rows: readonly WarDividerFeedRow[]): WarDividerFeedStats {
    const stats: WarDividerFeedStats = {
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
      if (row.tone !== undefined && element.tone !== row.tone) {
        element.tone = row.tone;
        changed = true;
      }
      if (element.animateUpdates !== this.animate)
        element.animateUpdates = this.animate;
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
    for (const key of Object.keys(stats) as (keyof WarDividerFeedStats)[])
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

export interface WarDividerClock {
  now(): number;
  setTimeout(callback: () => void, delay?: number): number;
  clearTimeout(handle: number | undefined): void;
}

export const systemClock: WarDividerClock = {
  now: () => globalThis.performance?.now() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};

export interface WarDividerFakeClock extends WarDividerClock {
  tick(ms: number): void;
  pending(): number;
}

/** A clock that only moves when told to, for repeatable tests of delays. */
export function createFakeClock(start = 0): WarDividerFakeClock {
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

export interface WarDividerReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, string | boolean | number>>;
}

/** States for screenshot and accessibility checks. */
export const dividerReferenceStates: readonly WarDividerReferenceState[] =
  Object.freeze<WarDividerReferenceState[]>([
    {
      id: 'default',
      description: 'Default line with a label',
      props: { label: 'Section' },
    },
    {
      id: 'vertical',
      description: 'Vertical orientation',
      props: { label: 'Vertical', orientation: 'vertical' },
    },
    {
      id: 'collapsible',
      description: 'Collapsible label',
      props: { label: 'Collapsible', collapsible: true },
    },
    {
      id: 'loading',
      description: 'Loading skeleton',
      props: { label: 'Loading', loading: true },
    },
    {
      id: 'invalid',
      description: 'Invalid data state',
      props: { label: 'Invalid', invalid: true },
    },
    {
      id: 'tone-danger',
      description: 'Danger tone',
      props: { label: 'Danger', tone: 'danger' },
    },
    {
      id: 'compact',
      description: 'Compact density',
      props: { label: 'Compact', density: 'compact' },
    },
    {
      id: 'long-label',
      description: 'Very long label',
      props: {
        label:
          'A very long label that has to wrap or shorten on narrow containers',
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
): WarDividerReferenceState[] {
  const random = seededRandom(seed);
  return Array.from(
    { length: Math.min(Math.max(Math.floor(count), 0), 50) },
    () =>
      dividerReferenceStates[
        Math.floor(random() * dividerReferenceStates.length)
      ] as WarDividerReferenceState,
  );
}

export interface WarDividerDiagnostics {
  enabled: boolean;
  renders: number;
  updateMs: WarDividerFrameReport;
  warnings: string[];
  events: number;
}

/** Plain text summary of the diagnostics; shown only in the local panel. */
export function formatDiagnostics(report: WarDividerDiagnostics): string {
  if (!report.enabled) return 'Diagnostics are off.';
  return [
    `renders: ${report.renders}`,
    `update p95: ${report.updateMs.p95.toFixed(2)} ms (budget ${report.updateMs.budget} ms)`,
    `events: ${report.events}`,
    ...report.warnings.map((warning) => `warning: ${warning}`),
  ].join('\n');
}

// ------------------------------------------------------------ item data state

export interface WarDividerItemReport {
  state: WarDividerDataState;
  valid: number;
  invalid: number;
  next: string;
}

/** Classifies the divider items without ever throwing. Nulls, NaN, negative numbers and entries without a text label are invalid. */
export function classifyItems(
  items: unknown,
  {
    loading = false,
    invalid = false,
  }: { loading?: boolean; invalid?: boolean } = {},
): WarDividerItemReport {
  if (loading)
    return {
      state: 'loading',
      valid: 0,
      invalid: 0,
      next: 'Wait for the data to load.',
    };
  if (invalid)
    return {
      state: 'invalid',
      valid: 0,
      invalid: 0,
      next: 'Correct the values and try again.',
    };
  if (!Array.isArray(items) || items.length === 0)
    return {
      state: 'empty',
      valid: 0,
      invalid: 0,
      next: 'Add data or change the filter.',
    };
  const good = items.filter((item) => {
    if (typeof item === 'string') return true;
    return (
      typeof item === 'object' &&
      item !== null &&
      ['undefined', 'string'].includes(
        typeof (item as { label?: unknown }).label,
      )
    );
  }).length;
  const bad = items.length - good;
  if (!good)
    return {
      state: 'invalid',
      valid: 0,
      invalid: bad,
      next: 'Correct the values and try again.',
    };
  if (bad)
    return {
      state: 'partial',
      valid: good,
      invalid: bad,
      next: 'Review the entries marked invalid.',
    };
  return { state: 'ready', valid: good, invalid: 0, next: 'Nothing to do.' };
}
