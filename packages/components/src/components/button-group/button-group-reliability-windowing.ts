import { type WarButtonGroupSampling, type WarButtonGroupWindowResult, BUTTON_GROUP_SAMPLING_METHODS, createButtonGroupNumberFormat, computeSummariseButtonGroupCount } from './button-group-reliability-clock.js';

/**
 * Windows or uniformly samples a large dataset of buttons/items so rendering
 * stays bounded while always reporting the exact count of hidden items.
 */
export function computeWindowButtonGroupItems<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    offset?: number;
    method?: WarButtonGroupSampling;
    locale?: string;
  } = {},
): WarButtonGroupWindowResult<T> {
  const total = items.length;
  const method: WarButtonGroupSampling =
    (BUTTON_GROUP_SAMPLING_METHODS as readonly string[]).includes(
      options.method ?? '',
    )
      ? (options.method as WarButtonGroupSampling)
      : 'window';
  const limit = Math.trunc(Number(options.maxPoints));
  const fmt = createButtonGroupNumberFormat(options.locale);
  if (!(limit > 0) || total <= limit) {
    return {
      visible: items,
      total,
      hidden: 0,
      offset: 0,
      summarised: false,
      method,
      summaryText:
        total === 0 ? 'No items' : `Showing all ${fmt.format(total)} items`,
    };
  }
  if (method === 'sample') return computeSampleButtonGroupItems(items, limit, fmt, method);
  return computePageButtonGroupItems(items, limit, fmt, method, options);
}


/**
 * True when a raw numeric bound cannot be used as a non-negative integer
 * (`NaN`, `Infinity`, negative numbers, non-numeric strings or objects).
 * `null`, `undefined` and empty strings represent absent values, not invalid ones.
 */
export function isInvalidButtonGroupNumber(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number')
    return !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+\s*$/.test(raw);
  return true;
}


/** Fixed-capacity ring buffer for recent events and warnings. */
export class ButtonGroupRingLog<T> {
  private items: T[] = [];
  constructor(private readonly capacity: number) {}
  push(item: T): void {
    this.items.push(item);
    if (this.items.length > this.capacity)
      this.items.splice(0, this.items.length - this.capacity);
  }
  clear(): void {
    this.items = [];
  }
  get entries(): readonly T[] {
    return [...this.items];
  }
}


type SizeListener = (size: { width: number; height: number }) => void;


const sizeListeners = new WeakMap<Element, Set<SizeListener>>();

const observedSizeElements = new Set<Element>();

let sharedResizeObserver: ResizeObserver | undefined;

let sharedResizeCtor: typeof ResizeObserver | undefined;

export let resizeObservers = 0;

export let resizeTargets = 0;


const visibilityListeners = new WeakMap<
  Element,
  Set<(visible: boolean) => void>
>();

const observedVisibilityElements = new Set<Element>();

let sharedVisibilityObserver: IntersectionObserver | undefined;

let sharedVisibilityCtor: typeof IntersectionObserver | undefined;

export let visibilityObservers = 0;

export let visibilityTargets = 0;


/**
 * Observes container size through a single shared `ResizeObserver` across all
 * `war-button-group` instances. Disconnects automatically when the last target leaves.
 */
export function createButtonGroupSizeObserver(
  element: Element,
  listener: SizeListener,
): () => void {
  const Observer = globalThis.ResizeObserver;
  if (!Observer) return () => undefined;
  if (!sharedResizeObserver || sharedResizeCtor !== Observer) {
    sharedResizeObserver?.disconnect();
    sharedResizeCtor = Observer;
    resizeObservers += 1;
    sharedResizeObserver = new Observer((entries) => {
      for (const entry of entries) {
        const box = entry.contentRect;
        const size = { width: box?.width ?? 0, height: box?.height ?? 0 };
        const targets = entry.target
          ? [entry.target]
          : [...observedSizeElements];
        for (const target of targets) {
          for (const each of sizeListeners.get(target) ?? []) each(size);
        }
      }
    });
  }
  let set = sizeListeners.get(element);
  if (!set) {
    set = new Set();
    sizeListeners.set(element, set);
    observedSizeElements.add(element);
    sharedResizeObserver.observe(element);
    resizeTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = sizeListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    sizeListeners.delete(element);
    observedSizeElements.delete(element);
    if (typeof sharedResizeObserver?.unobserve === 'function') {
      sharedResizeObserver.unobserve(element);
    }
    resizeTargets = Math.max(0, resizeTargets - 1);
    if (resizeTargets === 0) {
      sharedResizeObserver?.disconnect();
      sharedResizeObserver = undefined;
      sharedResizeCtor = undefined;
    }
  };
}


/**
 * Observes visibility through a single shared `IntersectionObserver` across
 * all `war-button-group` instances. Falls back to immediately visible when unavailable.
 */
export function createButtonGroupVisibilityObserver(
  element: Element,
  listener: (visible: boolean) => void,
): () => void {
  const Observer = globalThis.IntersectionObserver;
  if (!Observer) {
    listener(true);
    return () => undefined;
  }
  if (!sharedVisibilityObserver || sharedVisibilityCtor !== Observer) {
    sharedVisibilityObserver?.disconnect();
    sharedVisibilityCtor = Observer;
    visibilityObservers += 1;
    sharedVisibilityObserver = new Observer((entries) => {
      for (const entry of entries) {
        const targets = entry.target
          ? [entry.target]
          : [...observedVisibilityElements];
        for (const target of targets) {
          for (const each of visibilityListeners.get(target) ?? [])
            each(entry.isIntersecting);
        }
      }
    });
  }
  let set = visibilityListeners.get(element);
  if (!set) {
    set = new Set();
    visibilityListeners.set(element, set);
    observedVisibilityElements.add(element);
    sharedVisibilityObserver.observe(element);
    visibilityTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = visibilityListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    visibilityListeners.delete(element);
    observedVisibilityElements.delete(element);
    if (typeof sharedVisibilityObserver?.unobserve === 'function') {
      sharedVisibilityObserver.unobserve(element);
    }
    visibilityTargets = Math.max(0, visibilityTargets - 1);
    if (visibilityTargets === 0) {
      sharedVisibilityObserver?.disconnect();
      sharedVisibilityObserver = undefined;
      sharedVisibilityCtor = undefined;
    }
  };
}

/** Evenly samples the items down to the limit and summarises the result. */
function computeSampleButtonGroupItems<T>(items: readonly T[], limit: number, fmt: Intl.NumberFormat, method: WarButtonGroupSampling): WarButtonGroupWindowResult<T> {
  const total = items.length;
    const sampled: T[] = [];
    const stride = (total - 1) / Math.max(1, limit - 1);
    for (let i = 0; i < limit; i += 1) {
      const idx = Math.min(total - 1, Math.round(i * stride));
      sampled.push(items[idx]!);
    }
    const hidden = total - sampled.length;
    return {
      visible: sampled,
      total,
      hidden,
      offset: 0,
      summarised: true,
      method,
      summaryText: `Sampled ${fmt.format(sampled.length)} of ${fmt.format(total)} items (${fmt.format(hidden)} hidden)`,
    };
}

/** Slices the items from the requested offset and summarises the page. */
function computePageButtonGroupItems<T>(items: readonly T[], limit: number, fmt: Intl.NumberFormat, method: WarButtonGroupSampling, options: { offset?: number; locale?: string }): WarButtonGroupWindowResult<T> {
  const total = items.length;
  const maxOffset = Math.max(0, total - limit);
  const offset = Math.min(
    maxOffset,
    Math.max(0, Math.trunc(Number(options.offset) || 0)),
  );
  const visible = items.slice(offset, offset + limit);
  const hidden = total - visible.length;
  const summary =
    method === 'cap' || method === 'compact'
      ? `${computeSummariseButtonGroupCount(total, { maxPoints: limit, sampling: method, locale: options.locale }).text} (${fmt.format(hidden)} hidden)`
      : `Showing ${fmt.format(offset + 1)}–${fmt.format(offset + visible.length)} of ${fmt.format(total)} items (${fmt.format(hidden)} hidden)`;
  return {
    visible,
    total,
    hidden,
    offset,
    summarised: true,
    method,
    summaryText: summary,
  };
}
