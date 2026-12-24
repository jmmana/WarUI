import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { PagingHost } from './paging.js';
import type { WarDataViewScrollToIndexOptions } from './virtualoffsets.js';

type Key = string | number;

export type WarDataViewScrollFailure = 'not-found' | 'error';

export class WarDataViewScrollToItemError extends Error {
  constructor(
    readonly reason: WarDataViewScrollFailure,
    readonly key: Key,
    readonly cause?: unknown,
  ) {
    super(`scrollToItemKey(${String(key)}) failed: ${reason}`);
  }
}

interface KeyHost extends PagingHost {
  visibleKeys(): Key[];
  getItemByKey(key: Key): unknown;
  scrollToIndex(
    index: number,
    options: WarDataViewScrollToIndexOptions,
  ): Promise<void>;
  announce?: (text: string) => void;
  announcement?: string;
}

export interface WarDataViewScrollToItemOptions extends WarDataViewScrollToIndexOptions {
  /** Items to load around an unloaded target. */
  windowSize?: number;
}

type Fail = (reason: WarDataViewScrollFailure, cause?: unknown) => never;

/** Resolves an unloaded key, loads its window into the host and waits for render. */
async function loadWindowForKey(
  host: KeyHost,
  key: Key,
  options: WarDataViewScrollToItemOptions,
  fail: Fail,
): Promise<void> {
  const paging = host.paging;
  if (!paging?.resolveKey) return fail('not-found');
  const controller = new AbortController();
  try {
    const target = await paging.resolveKey(key, controller.signal);
    if (!target) return fail('not-found');
    const limit = options.windowSize ?? paging.limit ?? 30;
    let items: Record<string, unknown>[];
    if ('cursor' in target) {
      if (!paging.loadCursor) return fail('error');
      const result = await paging.loadCursor(
        { cursor: target.cursor, direction: 'forward', towards: 'after', limit },
        controller.signal,
      );
      items = result.items;
    } else {
      if (!paging.loadWindow) return fail('error');
      items = await paging.loadWindow(
        { index: target.index, limit },
        controller.signal,
      );
    }
    host.data = items;
    await (host as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
  } catch (error) {
    if (error instanceof WarDataViewScrollToItemError) throw error;
    return fail('error', error);
  }
}

/**
 * Scrolls to an item by key. A loaded key needs no request. An unloaded key
 * is resolved once, its window is loaded (gaps are allowed) and then shown.
 */
async function handleScrollToItem(
  host: KeyHost,
  key: Key,
  options: WarDataViewScrollToItemOptions = {},
): Promise<void> {
  const fail: Fail = (reason, cause) => {
    const error = new WarDataViewScrollToItemError(reason, key, cause);
    host.paging?.onScrollToItemFailed?.({ key, reason });
    host.emit('scroll-to-item-failed', { key, reason });
    throw error;
  };
  const loaded = (): number => host.visibleKeys().indexOf(key);
  // A pager that cuts the data here counts over all of it, not over the page.
  let index = dataViewFeatures.pagedIndexOf?.(host, key) ?? -1;
  const isPaged = index >= 0;
  if (!isPaged) index = loaded();
  if (index < 0) {
    await loadWindowForKey(host, key, options, fail);
    index = loaded();
    if (index < 0) return fail('not-found');
  }
  await host.scrollToIndex(index, { align: 'center', ...options });
  const total = host.paging?.totalCount ?? (isPaged
    ? (dataViewFeatures.getPageInfo?.(host)?.total ?? 0)
    : host.visibleKeys().length);
  const text = `Item ${(index + 1).toLocaleString('en-US')} of ${!isPaged && host.paging?.totalCount === undefined ? 'about ' : ''}${total.toLocaleString('en-US')}`;
  host.emit('scroll-to-item', { key, index, announcement: text });
  dataViewFeatures.announceScroll?.(host, text);
}

/** Scrolls to an item by key, turning to its page, and focuses it; false when it is not there. */
async function handleScrollToKey(host: KeyHost, key: Key): Promise<boolean> {
  try {
    await handleScrollToItem(host, key);
    (host as unknown as HTMLElement).shadowRoot?.querySelector<HTMLElement>(`[data-war-row][data-key="${String(key)}"]`)?.focus();
    return true;
  } catch {
    return false;
  }
}

function announceScroll(host: object, text: string): void {
  const target = host as { announcement?: string; requestUpdate?: () => void };
  target.announcement = text;
  target.requestUpdate?.();
}

export { handleScrollToItem as scrollToItemKey };
registerDataViewFeatures({
  scrollToItemKey: handleScrollToItem,
  scrollToKey: handleScrollToKey,
  announceScroll,
});
