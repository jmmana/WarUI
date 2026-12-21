import { createObserverHubs, type DataReport, type DataStateName, type FeatureLoadState, type FrameReport } from '../../base/reliability-kit.js';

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


export const hubs = createObserverHubs();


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


export const accuracyNotes: Record<WarDividerLimitMethod, string> = {
  windowing:
    'Exact: only the entries in the window are shown, none are changed.',
  sampling:
    'Approximate: evenly spaced entries are shown; the first and last are always kept.',
  aggregate:
    'Summarised: each bucket stands for a range of entries and shows their count.',
};


/** Takes a window of `max` consecutive entries starting at `start` (clamped into range). */
function getWindowItems<T>(list: readonly T[], max: number, start: number): T[] {
  const from = Math.min(
    Math.max(Math.floor(Number.isFinite(start) ? start : 0), 0),
    list.length - max,
  );
  return list.slice(from, from + max);
}

/** Picks `max` entries spread evenly across the list. */
function getSampleItems<T>(list: readonly T[], max: number): T[] {
  const items: T[] = [];
  for (let at = 0; at < max; at += 1) {
    const index = max === 1 ? 0 : Math.round((at * (list.length - 1)) / (max - 1));
    items.push(list[index] as T);
  }
  return items;
}

/** Groups the list into at most `max` ranges, each described by an aggregate entry. */
function getAggregateItems(total: number, max: number): WarDividerAggregate[] {
  const size = Math.ceil(total / max);
  const items: WarDividerAggregate[] = [];
  for (let from = 0; from < total; from += size) {
    const to = Math.min(from + size, total) - 1;
    items.push({ aggregate: true, from, to, count: to - from + 1 });
  }
  return items;
}

/** Reduces an over-long list with the chosen method. */
function getReducedItems<T>(
  list: readonly T[],
  max: number,
  method: WarDividerLimitMethod,
  start: number,
): (T | WarDividerAggregate)[] {
  if (method === 'windowing') return getWindowItems(list, max, start);
  if (method === 'sampling') return getSampleItems(list, max);
  return getAggregateItems(list.length, max);
}

/** Reduces a long list to at most `maxPoints` entries and reports what is hidden. Never mutates its input. */
export function getLimitedItems<T>(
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
  const items = getReducedItems(list, max, chosen, start);
  return {
    ...base,
    items,
    shown: items.length,
    hidden: total - items.length,
    summarized: chosen !== 'windowing',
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


export interface FeedTarget extends HTMLElement {
  label: string;
  tone: string | undefined;
  animateUpdates: boolean;
}

export { getLimitedItems as limitItems };
