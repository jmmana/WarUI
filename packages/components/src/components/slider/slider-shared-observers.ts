import type { WarSliderSharedObserverStats } from './slider-reliability-types.js';

// --- Shared Intl Formatter Cache (SLID-A11-F05) ---

const numberFormatCache = new Map<string, Intl.NumberFormat>();

const dateFormatCache = new Map<string, Intl.DateTimeFormat>();

const MAX_FORMATTER_CACHE = 128;


export function getSharedNumberFormatter(
  locale: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${options ? JSON.stringify(options) : ''}`;
  let fmt = numberFormatCache.get(key);
  if (!fmt) {
    if (numberFormatCache.size >= MAX_FORMATTER_CACHE) {
      const oldest = numberFormatCache.keys().next().value;
      if (oldest !== undefined) numberFormatCache.delete(oldest);
    }
    fmt = new Intl.NumberFormat(locale, options);
    numberFormatCache.set(key, fmt);
  }
  return fmt;
}


export function getSharedDateTimeFormatter(
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${options ? JSON.stringify(options) : ''}`;
  let fmt = dateFormatCache.get(key);
  if (!fmt) {
    if (dateFormatCache.size >= MAX_FORMATTER_CACHE) {
      const oldest = dateFormatCache.keys().next().value;
      if (oldest !== undefined) dateFormatCache.delete(oldest);
    }
    fmt = new Intl.DateTimeFormat(locale, options);
    dateFormatCache.set(key, fmt);
  }
  return fmt;
}


export function clearSharedFormatterCache(): void {
  numberFormatCache.clear();
  dateFormatCache.clear();
}


// --- Shared ResizeObserver & IntersectionObserver Pools (SLID-A11-F05, F09) ---

type ResizeHandler = (entry: ResizeObserverEntry) => void;

type IntersectionHandler = (isIntersecting: boolean) => void;


const resizeListeners = new Map<Element, ResizeHandler>();

let sharedResizeObserver: ResizeObserver | null = null;

export let resizeObserversCreated = 0;


const intersectionListeners = new Map<Element, IntersectionHandler>();

let sharedIntersectionObserver: IntersectionObserver | null = null;

export let intersectionObserversCreated = 0;


export function observeSharedResize(
  target: Element,
  handler: ResizeHandler,
): () => void {
  if (typeof ResizeObserver === 'undefined') {
    return () => {};
  }
  if (!sharedResizeObserver) {
    sharedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cb = resizeListeners.get(entry.target);
        if (cb) cb(entry);
      }
    });
    resizeObserversCreated += 1;
  }
  resizeListeners.set(target, handler);
  sharedResizeObserver.observe(target);
  return () => {
    resizeListeners.delete(target);
    sharedResizeObserver?.unobserve(target);
    if (resizeListeners.size === 0 && sharedResizeObserver) {
      sharedResizeObserver.disconnect();
      sharedResizeObserver = null;
    }
  };
}


export function observeSharedIntersection(
  target: Element,
  handler: IntersectionHandler,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    handler(true);
    return () => {};
  }
  if (!sharedIntersectionObserver) {
    sharedIntersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const cb = intersectionListeners.get(entry.target);
        if (cb) cb(entry.isIntersecting);
      }
    });
    intersectionObserversCreated += 1;
  }
  intersectionListeners.set(target, handler);
  sharedIntersectionObserver.observe(target);
  return () => {
    intersectionListeners.delete(target);
    sharedIntersectionObserver?.unobserve(target);
    if (intersectionListeners.size === 0 && sharedIntersectionObserver) {
      sharedIntersectionObserver.disconnect();
      sharedIntersectionObserver = null;
    }
  };
}


export function getSliderSharedObserverStats(): WarSliderSharedObserverStats {
  return {
    resizeObserversCreated,
    resizeObservedElements: resizeListeners.size,
    intersectionObserversCreated,
    intersectionObservedElements: intersectionListeners.size,
    sharedFormatterCacheSize: numberFormatCache.size + dateFormatCache.size,
  };
}


export function resetSliderSharedObserversForTest(): void {
  sharedResizeObserver?.disconnect();
  sharedResizeObserver = null;
  resizeListeners.clear();
  resizeObserversCreated = 0;
  sharedIntersectionObserver?.disconnect();
  sharedIntersectionObserver = null;
  intersectionListeners.clear();
  intersectionObserversCreated = 0;
}
