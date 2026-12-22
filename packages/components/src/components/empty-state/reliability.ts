export interface WarEmptyStatePerf {
  /** Elapsed JavaScript time for the synchronous Lit update, in milliseconds. */
  duration: number;
  budget: number;
  overBudget: boolean;
}

export type WarEmptyStateSampling = 'window' | 'uniform';

/** Selects up to limit entries, using random access only. @exception default-path */
export function limitGuidance<T>(
  entries: readonly T[] | undefined,
  limit: number,
  mode: WarEmptyStateSampling,
): { entries: readonly T[]; omitted: number } {
  if (!entries || !Array.isArray(entries)) return { entries: [], omitted: 0 };
  const count = Math.min(entries.length, limit);
  if (count === entries.length) return { entries, omitted: 0 };
  if (mode !== 'uniform' || count < 2) {
    return {
      entries: entries.slice(0, count),
      omitted: entries.length - count,
    };
  }
  return {
    entries: Array.from(
      { length: count },
      (_, index) =>
        entries[Math.round((index * (entries.length - 1)) / (count - 1))] as T,
    ),
    omitted: entries.length - count,
  };
}

interface ObserverPool<Entry, Observer> {
  callbacks: Map<Element, (entry: Entry) => void>;
  observer: Observer;
}

const visibilityPools = new WeakMap<
  Document,
  ObserverPool<IntersectionObserverEntry, IntersectionObserver>
>();
const resizePools = new WeakMap<
  Document,
  ObserverPool<ResizeObserverEntry, ResizeObserver>
>();

export function observeEmptyStateVisibility(
  element: Element,
  callback: (entry: IntersectionObserverEntry) => void,
): (() => void) | undefined {
  const document = element.ownerDocument;
  const Observer = document.defaultView?.IntersectionObserver;
  if (!Observer) return undefined;
  let pool = visibilityPools.get(document);
  if (!pool) {
    const callbacks = new Map<
      Element,
      (entry: IntersectionObserverEntry) => void
    >();
    const observer = new Observer((entries) => {
      for (const entry of entries) callbacks.get(entry.target)?.(entry);
    });
    pool = { observer, callbacks };
    visibilityPools.set(document, pool);
  }
  pool.callbacks.set(element, callback);
  pool.observer.observe(element);
  return () => {
    pool.callbacks.delete(element);
    pool.observer.unobserve(element);
    // Discard queued observations for this mount. Other instances still need theirs.
    for (const entry of pool.observer.takeRecords()) {
      pool.callbacks.get(entry.target)?.(entry);
    }
    if (!pool.callbacks.size) {
      pool.observer.disconnect();
      visibilityPools.delete(document);
    }
  };
}

export function observeEmptyStateSize(
  element: Element,
  callback: (entry: ResizeObserverEntry) => void,
): (() => void) | undefined {
  const document = element.ownerDocument;
  const Observer = document.defaultView?.ResizeObserver;
  if (!Observer) return undefined;
  let pool = resizePools.get(document);
  if (!pool) {
    const callbacks = new Map<Element, (entry: ResizeObserverEntry) => void>();
    const observer = new Observer((entries) => {
      for (const entry of entries) callbacks.get(entry.target)?.(entry);
    });
    pool = { observer, callbacks };
    resizePools.set(document, pool);
  }
  pool.callbacks.set(element, callback);
  pool.observer.observe(element);
  return () => {
    pool.callbacks.delete(element);
    pool.observer.unobserve(element);
    if (!pool.callbacks.size) {
      pool.observer.disconnect();
      resizePools.delete(document);
    }
  };
}

export interface WarEmptyStateContent {
  title?: string;
  description?: string;
}

export type WarEmptyStateProducer = (
  signal: AbortSignal,
) => WarEmptyStateContent | Promise<WarEmptyStateContent>;

export type WarEmptyStateDataMessage =
  'empty' | 'loading' | 'partial' | 'invalid';
export type WarEmptyStateEventName = 'show' | 'hide' | 'action' | 'error';

export interface WarEmptyStateClock {
  now(): number;
  /** Schedule a callback and return an idempotent cancellation function. */
  schedule(callback: () => void, delay: number): () => void;
}

export const defaultEmptyStateClock: WarEmptyStateClock = {
  now: () => Date.now(),
  schedule(callback, delay) {
    const id = setTimeout(callback, delay);
    return () => clearTimeout(id);
  },
};

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

export function emptyStateDateFormatter(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = JSON.stringify([
    locale,
    options.dateStyle,
    options.timeStyle,
    options.timeZone,
  ]);
  const cached = dateFormatters.get(key);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat(locale, options);
  const oldest = dateFormatters.keys().next().value;
  if (dateFormatters.size >= 32 && oldest !== undefined)
    dateFormatters.delete(oldest);
  dateFormatters.set(key, formatter);
  return formatter;
}
