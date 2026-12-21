import { dataViewFeatures as F } from './features.js';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewScrollToIndexOptions } from './virtualoffsets.js';
import { stripEl } from './data-view-masonry-strip-index.js';

/** Scrolls a strip to an item index, or a grouped list to an index letter. */
export function getScrollToIndex(
  host: DataViewHost,
  target: number | string,
  options?: WarDataViewScrollToIndexOptions,
): boolean | void | Promise<void> {
  if (typeof target === 'number' && options)
    return F.scrollToIndexAligned?.(host, target, options) ?? Promise.resolve();
  if (typeof target === 'string') return F.scrollToIndex?.(host, target) ?? false;
  const strip = stripEl(host);
  const rows = strip?.querySelectorAll<HTMLElement>('[role="row"]');
  if (!strip || !rows?.length) return;
  const row = rows[Math.max(0, Math.min(rows.length - 1, Math.trunc(target)))]!;
  row.scrollIntoView({
    behavior: host.stripBehavior(),
    block: 'nearest',
    inline: host.snap === 'center' ? 'center' : 'start',
  });
}
