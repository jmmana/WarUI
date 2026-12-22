/** The one size observer shared by every pager. */

type Watcher = () => void;

/** The pagers being watched. */
export const watched = new Map<Element, Watcher>();
let shared: ResizeObserver | undefined;

/** Watches an element's size through one observer shared by every pager. @exception default-path */
export function syncDataPagerSize(
  element: Element,
  watcher: Watcher,
): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {};
  shared ??= new ResizeObserver((entries) => {
    for (const entry of entries) watched.get(entry.target)?.();
  });
  watched.set(element, watcher);
  shared.observe(element);
  return () => {
    watched.delete(element);
    shared?.unobserve(element);
    if (!watched.size) {
      shared?.disconnect();
      shared = undefined;
    }
  };
}
