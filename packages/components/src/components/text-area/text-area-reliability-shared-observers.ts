// ---------------------------------------------------------------------------
// F05 — Shared Observers & Formatter Cache (Many Instances)
// ---------------------------------------------------------------------------

interface ObserverBucket {
  resizeObserver: ResizeObserver | null;
  resizeCallbacks: Map<Element, (entry?: ResizeObserverEntry) => void>;
  intersectionObserver: IntersectionObserver | null;
  intersectionCallbacks: Map<Element, (visible: boolean) => void>;
}

const bucketsByDoc = new WeakMap<Document, ObserverBucket>();

/** Get bucket. @exception default-path */
function getBucket(doc: Document): ObserverBucket {
  let bucket = bucketsByDoc.get(doc);
  if (!bucket) {
    bucket = {
      resizeObserver: null,
      resizeCallbacks: new Map(),
      intersectionObserver: null,
      intersectionCallbacks: new Map(),
    };
    bucketsByDoc.set(doc, bucket);
  }
  return bucket;
}

/** Subscribes an element to the document-shared `ResizeObserver`. @exception default-path */
export function getObserveSharedResize(
  el: Element,
  callback: (entry?: ResizeObserverEntry) => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') {
    return () => {};
  }
  const doc = el.ownerDocument;
  const bucket = getBucket(doc);
  if (!bucket.resizeObserver) {
    bucket.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cb = bucket.resizeCallbacks.get(entry.target);
        if (cb) cb(entry);
      }
    });
  }
  bucket.resizeCallbacks.set(el, callback);
  bucket.resizeObserver.observe(el);
  return () => {
    bucket.resizeCallbacks.delete(el);
    bucket.resizeObserver?.unobserve(el);
    if (bucket.resizeCallbacks.size === 0) {
      bucket.resizeObserver?.disconnect();
      bucket.resizeObserver = null;
    }
  };
}

/** Subscribes an element to the document-shared `IntersectionObserver`. */
export function getObserveSharedIntersection(
  el: Element,
  callback: (visible: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    callback(true);
    return () => {};
  }
  const doc = el.ownerDocument;
  const bucket = getBucket(doc);
  if (!bucket.intersectionObserver) {
    bucket.intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const cb = bucket.intersectionCallbacks.get(entry.target);
        if (cb) cb(entry.isIntersecting || entry.intersectionRatio > 0);
      }
    });
  }
  bucket.intersectionCallbacks.set(el, callback);
  bucket.intersectionObserver.observe(el);
  return () => {
    bucket.intersectionCallbacks.delete(el);
    bucket.intersectionObserver?.unobserve(el);
    if (bucket.intersectionCallbacks.size === 0) {
      bucket.intersectionObserver?.disconnect();
      bucket.intersectionObserver = null;
    }
  };
}

export interface WarTextAreaSharedObserverStats {
  readonly resizeObserverCount: number;
  readonly intersectionObserverCount: number;
  readonly observedResizeTargets: number;
  readonly observedIntersectionTargets: number;
  readonly cachedFormatterCount: number;
}

const MAX_FORMATTER_CACHE = 64;

const formatterCache = new Map<string, unknown>();

function getRememberFormatter<T>(key: string, create: () => T): T {
  if (formatterCache.has(key)) {
    return formatterCache.get(key) as T;
  }
  if (formatterCache.size >= MAX_FORMATTER_CACHE) {
    const oldest = formatterCache.keys().next().value;
    if (oldest !== undefined) formatterCache.delete(oldest);
  }
  const instance = create();
  formatterCache.set(key, instance);
  return instance;
}

/** Returns a shared cached `Intl.NumberFormat` instance. */
export function getSharedNumberFormatter(
  locale: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `num:${locale}:${options ? JSON.stringify(options) : ''}`;
  return getRememberFormatter(
    key,
    () => new Intl.NumberFormat(locale, options),
  );
}

/** Returns a shared cached `Intl.PluralRules` instance. */
export function getSharedPluralRules(
  locale: string,
  options?: Intl.PluralRulesOptions,
): Intl.PluralRules {
  const key = `pl:${locale}:${options ? JSON.stringify(options) : ''}`;
  return getRememberFormatter(key, () => new Intl.PluralRules(locale, options));
}

/** Reports active shared observer counts for a `Document`. */
export function getSharedObserverStats(
  doc: Document = globalThis.document,
): WarTextAreaSharedObserverStats {
  const bucket = doc ? bucketsByDoc.get(doc) : undefined;
  return {
    resizeObserverCount: bucket?.resizeObserver ? 1 : 0,
    intersectionObserverCount: bucket?.intersectionObserver ? 1 : 0,
    observedResizeTargets: bucket?.resizeCallbacks.size ?? 0,
    observedIntersectionTargets: bucket?.intersectionCallbacks.size ?? 0,
    cachedFormatterCount: formatterCache.size,
  };
}
