import { dataViewFeatures as F } from './features.js';
import { handlePartCall } from './data-view-feature-calls.js';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewScrollToIndexOptions } from './virtualoffsets.js';

/** Scrolls a strip to an item index, or a grouped list to an index letter. */
function handleScrollToIndex(
  host: DataViewHost,
  target: number | string,
  options?: WarDataViewScrollToIndexOptions,
): boolean | void | Promise<void> {
  if (typeof target === 'number' && options)
    return F.scrollToIndexAligned?.(host, target, options) ?? Promise.resolve();
  if (typeof target === 'string') return handlePartCall(host, 'localGroups', 'scrollToIndex', false, target);
  const strip = host.stripEl();
  const rows = strip?.querySelectorAll<HTMLElement>('[role="row"]');
  if (!strip || !rows?.length) return;
  const row = rows[Math.max(0, Math.min(rows.length - 1, Math.trunc(target)))]!;
  row.scrollIntoView({
    behavior: host.stripBehavior(),
    block: 'nearest',
    inline: host.snap === 'center' ? 'center' : 'start',
  });
}

export { handleScrollToIndex as scrollToIndex };
