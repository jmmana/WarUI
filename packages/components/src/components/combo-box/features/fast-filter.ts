/** Indexed, memoized and worker filtering: loads with `memoize-filter`, `incremental-rendering` or `filter-worker`. */
import { FastFilter } from '../combo-fast.js';

type Host = {
  requestUpdate(): void;
  emit(name: string, detail: unknown): boolean;
};

/** Creates the fast filter of one combo box, wired to its events. */
export function createFastFilter(element: HTMLElement): FastFilter {
  const host = element as unknown as Host;
  const fast: FastFilter = new FastFilter({
    changed: () => host.requestUpdate(),
    progress: (done, total) => host.emit('index-progress', { done, total }),
    ready: () => host.emit('index-ready', { count: fast.indexedCount }),
    workerError: (reason) => {
      host.emit('worker-error', {
        message: reason instanceof Error ? reason.message : String(reason),
      });
    },
  });
  return fast;
}
