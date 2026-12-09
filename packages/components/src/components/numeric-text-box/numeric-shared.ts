/** One observer per query for every instance on the page. */
type Listener = () => void;

interface Shared {
  query: MediaQueryList | undefined;
  listeners: Set<Listener>;
  handler: () => void;
}

const queries = new Map<string, Shared>();

/** Subscribes to a media query through one shared listener; returns the unsubscribe function. */
export function watchMedia(query: string, listener: Listener): () => void {
  let shared = queries.get(query);
  if (!shared) {
    const created: Shared = {
      query: globalThis.matchMedia?.(query),
      listeners: new Set(),
      handler: () => created.listeners.forEach((item) => item()),
    };
    created.query?.addEventListener?.('change', created.handler);
    queries.set(query, created);
    shared = created;
  }
  shared.listeners.add(listener);
  const owner = shared;
  return () => {
    owner.listeners.delete(listener);
    if (owner.listeners.size === 0) {
      owner.query?.removeEventListener?.('change', owner.handler);
      queries.delete(query);
    }
  };
}

/** Whether a media query matches now. */
export function matches(query: string): boolean {
  return globalThis.matchMedia?.(query)?.matches ?? false;
}

/** Number of live shared observers (for tests and diagnostics). */
export function sharedObserverCount(): number {
  return queries.size + (resizer ? 1 : 0);
}

const sizeListeners = new Map<Element, (width: number) => void>();
let resizer: ResizeObserver | undefined;

/** Watches the width of an element through a single ResizeObserver. */
export function watchWidth(
  element: Element,
  listener: (width: number) => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  resizer ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      sizeListeners.get(entry.target)?.(entry.contentRect.width);
  });
  sizeListeners.set(element, listener);
  resizer.observe(element);
  return () => {
    sizeListeners.delete(element);
    resizer?.unobserve(element);
    if (sizeListeners.size === 0) {
      resizer?.disconnect();
      resizer = undefined;
    }
  };
}
