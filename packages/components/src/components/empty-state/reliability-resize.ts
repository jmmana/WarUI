/** One ResizeObserver per document, shared by the compact empty states. */
import type { ObserverPool } from './reliability.js';

const resizePools = new WeakMap<
  Document,
  ObserverPool<ResizeObserverEntry, ResizeObserver>
>();

/** Reports the size of an element until the returned function is called. */
export function syncEmptyStateSize(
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
