import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { ViewSnapshot } from './data-list-types.js';
import { WarDataListRangeLoader } from './range.js';
import type { WarDataListItem,WarDataListKey,WarDataListPreserveState,WarDataListRequest,WarDataListStateRestore } from './types.js';
import { handleSetItems } from './data-list-items-source.js';
import { validateResponse } from './data-list-loading-pages.js';

/** Executes initRange for WarDataList. */
export function loadRange(host: DataListHost): void {
  host.rangeLoader?.clear();
  const provider = host.dataProvider!;
  const size = host.pageSize || host.count;
  host.total = undefined;
  host.rangeLoader = new WarDataListRangeLoader({
    pageSize: size,
    pageCacheSize: host.pageCacheSize,
    fetchPage: async (page, signal) => {
      const request: WarDataListRequest = {
        start: page * size,
        count: size,
        sort: host.sort,
        filter: host.filter,
        cursor: undefined,
        signal,
      };
      host.event('dataRequest', { request, attempt: 1 });
      const result = await (typeof provider === 'function'
        ? provider(request)
        : provider.getData(request));
      const response = validateResponse(host, result, size);
      if (response.total !== undefined && response.total !== host.total) {
        host.total = response.total;
        queueMicrotask(() => syncRange(host, true));
      }
      host.event('dataLoad', { request, response, attempt: 1 });
      return response;
    },
    onChange: () => {
      syncRange(host, false);
      host.state('ready');
    },
    onError: (error) => {
      host.loadError = error;
      host.state('error');
    },
  });
  host.state('loading');
  syncRange(host, true);
}

/** Executes jumpTo for WarDataList. */
export function jumpTo(host: DataListHost, index: number): void {
  const max = Math.max(
    0,
    (host.total ?? host.viewportCount) - host.viewportCount,
  );
  host.viewportStart = Math.max(0, Math.min(max, Math.trunc(index) || 0));
}

/** Executes scheduleRange for WarDataList. */
export function handleScheduleRange(host: DataListHost): void {
  syncRange(host, false);
  clearTimeout(host.rangeTimer);
  host.rangeTimer = setTimeout(
    () => syncRange(host, true),
    host.scrollDebounce,
  );
}

/** Executes syncRange for WarDataList. */
export function syncRange(host: DataListHost, fetch: boolean): void {
  const loader = host.rangeLoader;
  if (!loader) return;
  const total = host.total ?? host.viewportCount;
  if (fetch)
    loader.request(
      host.viewportStart,
      host.viewportCount,
      host.rangeBuffer ?? 0,
      total,
    );
  const end = Math.min(total, host.viewportStart + host.viewportCount);
  const window: WarDataListItem[] = [];
  for (let i = host.viewportStart; i < end; i++)
    window.push(loader.isLoaded(i) ? loader.itemAt(i) : { __placeholder: i });
  handleSetItems(host, window);
}

/** Executes listElement for WarDataList. */
export function listElement(host: DataListHost): HTMLElement | null {
  return host.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null;
}

/** Executes captureState for WarDataList. */
export function updateCaptureState(host: DataListHost, override?: WarDataListPreserveState): void {
  const preserve = { ...host.preserveState, ...override };
  const list = listElement(host);
  const snapshot: ViewSnapshot = {
    scrollTop: list?.scrollTop ?? 0,
    anchorOffset: 0,
    focusKey:
      host.shadowRoot?.activeElement
        ?.getAttribute('role')
        ?.endsWith('item') === true
        ? host.focusedKey
        : undefined,
    focusIndex: host.rows.findIndex((row) => row.key === host.focusedKey),
    selected: [...host.selectedKeys],
    preserve,
  };
  if (list && host.scrollAnchor === 'key') {
    for (const element of list.querySelectorAll<HTMLElement>(ITEM_SELECTOR)) {
      if (element.offsetTop + element.offsetHeight > list.scrollTop) {
        const row = host.rows[Number(element.dataset.index)];
        snapshot.anchorKey = row?.key;
        snapshot.anchorOffset = element.offsetTop - list.scrollTop;
        break;
      }
    }
  }
  host.snapshot = snapshot;
}

type Snapshot = NonNullable<DataListHost['snapshot']>;

/** Restores the scroll position from the anchor row or the saved offset. */
function restoreScroll(host: DataListHost, snapshot: Snapshot, list: HTMLElement, detail: WarDataListStateRestore): void {
  host.restoring = true;
  const anchor =
    snapshot.anchorKey === undefined
      ? undefined
      : host.rows.findIndex((row) => row.key === snapshot.anchorKey);
  const element =
    anchor !== undefined && anchor >= 0
      ? list.querySelector<HTMLElement>(`[data-index="${anchor}"]`)
      : null;
  list.scrollTop = element
    ? element.offsetTop - snapshot.anchorOffset
    : snapshot.scrollTop;
  detail.scrollTop = list.scrollTop;
  setTimeout(() => {
    host.restoring = false;
  }, 0);
}

/** Restores focus to the saved row or a neighbour when it was removed. */
function restoreFocus(host: DataListHost, snapshot: Snapshot, detail: WarDataListStateRestore): void {
  let index = host.rows.findIndex((row) => row.key === snapshot.focusKey);
  if (index < 0 && host.rows.length) {
    index = Math.max(0, Math.min(host.rows.length - 1, snapshot.focusIndex));
    detail.focusMoved = true;
    host.announcement =
      'The focused item was removed, focus moved to a neighbour';
    host.announcementAt = Date.now();
  }
  if (index < 0) return;
  detail.focusKey = host.rows[index]?.key;
  host.focusedKey = detail.focusKey;
  host.shadowRoot
    ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    ?.focus({ preventScroll: true });
}

/** Executes applySnapshot for WarDataList. */
export function applySnapshot(host: DataListHost): void {
  const snapshot = host.snapshot;
  if (!snapshot) return;
  host.snapshot = undefined;
  const present = new Set(host.rows.map((row) => row.key));
  const detail: WarDataListStateRestore = {
    restoredKeys: [],
    droppedKeys: [],
    focusMoved: false,
  };
  if (snapshot.preserve.selection !== false) {
    detail.restoredKeys = snapshot.selected.filter((key) => present.has(key));
    detail.droppedKeys = snapshot.selected.filter((key) => !present.has(key));
    host.selectedKeys = detail.restoredKeys;
  }
  const list = listElement(host);
  if (list && snapshot.preserve.scroll !== false)
    restoreScroll(host, snapshot, list, detail);
  if (snapshot.preserve.focus !== false && snapshot.focusKey !== undefined)
    restoreFocus(host, snapshot, detail);
  host.event('stateRestore', detail);
}

/** Executes refreshItem for WarDataList. */
export function refreshItem(host: DataListHost, key: WarDataListKey): void {
  host.forced.add(key);
  host.dirty = true;
  host.requestUpdate();
}

/** Executes checksum for WarDataList. */
export function checksum(host: DataListHost, item: unknown): string | undefined {
  try {
    return JSON.stringify(item);
  } catch {
    return undefined;
  }
}
