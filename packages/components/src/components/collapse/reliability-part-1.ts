import { createObserverHubs, type DataReport, type DataStateName, type FeatureLoadState, type FrameReport } from '../../base/reliability-kit.js';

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


export const hubs = createObserverHubs();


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


export const accuracyNotes: Record<WarCollapseLimitMethod, string> = {
  windowing:
    'Exact: only the entries in the window are shown, none are changed.',
  sampling:
    'Approximate: evenly spaced entries are shown; the first and last are always kept.',
  aggregate:
    'Summarised: each bucket stands for a range of entries and shows their count.',
};


type LimitBase = { total: number; method: WarCollapseLimitMethod; accuracy: string };

/** Returns the window of `max` entries starting at `start`. */
function getWindowItems<T>(list: readonly T[], max: number, start: number, base: LimitBase): WarCollapseLimited<T> {
  const total = list.length;
  const from = Math.min(
    Math.max(Math.floor(Number.isFinite(start) ? start : 0), 0),
    total - max,
  );
  const items = list.slice(from, from + max);
  return { ...base, items, shown: items.length, hidden: total - items.length, summarized: false };
}

/** Returns `max` evenly spaced entries, always keeping the first and last. */
function getSampleItems<T>(list: readonly T[], max: number, base: LimitBase): WarCollapseLimited<T> {
  const total = list.length;
  const items: T[] = [];
  for (let at = 0; at < max; at += 1) {
    const index = max === 1 ? 0 : Math.round((at * (total - 1)) / (max - 1));
    items.push(list[index] as T);
  }
  return { ...base, items, shown: items.length, hidden: total - items.length, summarized: true };
}

/** Returns one bucket per range of entries with the count of each. */
function getBucketItems<T>(list: readonly T[], max: number, base: LimitBase): WarCollapseLimited<T> {
  const total = list.length;
  const size = Math.ceil(total / max);
  const items: WarCollapseAggregate[] = [];
  for (let from = 0; from < total; from += size) {
    const to = Math.min(from + size, total) - 1;
    items.push({ aggregate: true, from, to, count: to - from + 1 });
  }
  return { ...base, items, shown: items.length, hidden: total - items.length, summarized: true };
}

/** Reduces a long list to at most `maxPoints` entries and reports what is hidden. Never mutates its input. */
export function resolveLimitedItems<T>(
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
    return { ...base, items: [...list], shown: total, hidden: 0, summarized: false };
  }
  if (chosen === 'windowing') return getWindowItems(list, max, start, base);
  if (chosen === 'sampling') return getSampleItems(list, max, base);
  return getBucketItems(list, max, base);
}

export { resolveLimitedItems as limitItems };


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


export interface FeedTarget extends HTMLElement {
  label: string;
  open: boolean | undefined;
  animation: string;
}
