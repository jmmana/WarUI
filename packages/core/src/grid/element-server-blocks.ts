/**
 * Infinite and windowed server rows on `<war-grid>` (GRID-A04): blocks are
 * requested as the grid scrolls, through the same `serverData.load` as the
 * paged mode, with `pageIndex` as the block number.
 */
import type { GridApi } from './create-grid.js';
import type { GridView } from './view/grid-view.js';
import {
  mergeChanges,
  openStream,
  type ElementServer,
  type ElementServerHost,
  type WarGridServerChange,
  type WarGridServerState,
} from './element-server.js';

export function mountElementServerBlocks<TRow extends object>(
  api: GridApi<TRow>,
  view: GridView<TRow>,
  host: ElementServerHost<TRow>,
): ElementServer {
  const { data } = host;
  const windowed = data.mode === 'window';
  const size = Math.max(1, Math.floor(data.blockSize ?? 100));
  const keep = Math.max(1, Math.floor(data.maxCachedBlocks ?? 20));
  const listeners = new Set<() => void>();
  const loading = new Map<number, AbortController>();
  /** Windowed: rows by block number. */
  const blocks = new Map<number, readonly TRow[]>();
  const stale = new Set<number>();
  /** Infinite: every row received, in order. */
  let list: TRow[] = [];
  let next = 0;
  let ended = false;
  let total: number | undefined;
  let error: unknown;
  let disposed = false;
  let drawn: TRow[] = [];
  const placeholders = new Map<number, TRow>();
  const pending = new WeakSet<object>();

  const frame = view.element;
  const scroller = view.gridElement;
  const doc = frame.ownerDocument;
  const status = doc.createElement('div');
  status.className = 'wg-block-status';
  const message = doc.createElement('span');
  const retry = doc.createElement('button');
  retry.type = 'button';
  retry.className = 'wg-btn';
  status.append(message, retry);
  frame.append(status);

  const loaded = () => {
    if (!windowed) return list.length;
    let count = 0;
    for (const rows of blocks.values()) count += rows.length;
    return count;
  };
  const getState = (): WarGridServerState => ({
    loading: loading.size > 0,
    error,
    pageIndex: 0,
    pageSize: size,
    totalCount: total ?? loaded(),
    loadedCount: loaded(),
  });
  const notify = () => {
    const state = getState();
    const failed = error !== undefined;
    const texts = host.texts();
    status.hidden = !state.loading && !failed;
    status.setAttribute('role', failed ? 'alert' : 'status');
    message.textContent = failed
      ? texts.serverError
      : state.loadedCount
        ? texts.serverMore
        : texts.serverLoading;
    retry.textContent = texts.retry;
    retry.hidden = !failed;
    frame.setAttribute('aria-busy', String(state.loading));
    host.changed(state);
    for (const listener of [...listeners]) listener();
  };

  const placeholder = (index: number): TRow => {
    let row = placeholders.get(index);
    if (!row) {
      row = {} as TRow;
      placeholders.set(index, row);
      pending.add(row);
    }
    return row;
  };
  const publish = () => {
    let rows = list;
    if (windowed) {
      drawn = Array.from({ length: total ?? 0 }, (_, index) => {
        const row = blocks.get(Math.floor(index / size))?.[index % size];
        return row ?? placeholder(index);
      });
      rows = [...blocks.keys()]
        .sort((a, b) => a - b)
        .flatMap((key) => [...blocks.get(key)!]);
    }
    api.setRows(rows);
    api.flush();
  };

  /** First and last row in view. */
  const visible = (): [number, number] => {
    const line = scroller.querySelector<HTMLElement>('[data-row]');
    const height = line?.offsetHeight || 36;
    const first = Math.floor(scroller.scrollTop / height);
    const shown = Math.ceil((scroller.clientHeight || host.height()) / height);
    return [first, first + shown];
  };
  const wanted = (): number[] => {
    const [first, last] = visible();
    if (!windowed)
      return !ended && last >= list.length - size / 2 ? [next] : [];
    if (total === undefined) return [0];
    const from = Math.floor(first / size);
    const to = Math.floor(Math.max(first, Math.min(last, total - 1)) / size);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(
      (key) => key * size < total!,
    );
  };

  const evict = (shown: readonly number[]) => {
    const center = shown[0] ?? 0;
    const far = [...blocks.keys()]
      .filter((key) => !shown.includes(key))
      .sort((a, b) => Math.abs(b - center) - Math.abs(a - center));
    while (blocks.size > keep && far.length) blocks.delete(far.shift()!);
  };

  const load = async (key: number): Promise<void> => {
    const controller = new AbortController();
    loading.set(key, controller);
    notify();
    try {
      const result = await data.load({
        sort: api.getSortModel(),
        ...host.filters(),
        pageIndex: key,
        pageSize: size,
        signal: controller.signal,
      });
      if (controller.signal.aborted || disposed || api.isDisposed()) return;
      loading.delete(key);
      stale.delete(key);
      total = Number.isFinite(result.totalCount)
        ? result.totalCount
        : undefined;
      if (windowed) {
        total ??= key * size + result.rows.length;
        blocks.set(key, result.rows);
        evict(wanted());
      } else {
        // Rows pushed by the stream shift the server offsets: skip repeats.
        const seen = new Set(list.map((row) => host.idOf(row)));
        list = list.concat(
          result.rows.filter((row) => {
            const id = host.idOf(row);
            return id === undefined || !seen.has(id);
          }),
        );
        next = key + 1;
        ended =
          result.rows.length < size ||
          (total !== undefined && list.length >= total);
      }
      publish();
      notify();
      ensure();
    } catch (problem) {
      if (controller.signal.aborted || disposed) return;
      loading.delete(key);
      error = problem;
      notify();
    }
  };

  /** Requests what the viewport needs and is not there or on its way. */
  function ensure(): void {
    if (disposed || api.isDisposed() || error !== undefined) return;
    const keys = wanted();
    if (windowed)
      for (const [key, controller] of loading)
        if (!keys.includes(key)) {
          controller.abort();
          loading.delete(key);
          notify();
        }
    for (const key of keys)
      if (!loading.has(key) && (!blocks.has(key) || stale.has(key)))
        void load(key);
  }

  const abort = () => {
    for (const controller of loading.values()) controller.abort();
    loading.clear();
  };
  const restart = () => {
    abort();
    blocks.clear();
    stale.clear();
    list = [];
    next = 0;
    ended = false;
    total = undefined;
    error = undefined;
    scroller.scrollTop = 0;
    publish();
    ensure();
    notify();
  };

  const apply = (changes: readonly WarGridServerChange<TRow>[]) => {
    if (disposed || api.isDisposed()) return;
    if (windowed) {
      let shifted = false;
      let updated = false;
      for (const [key, rows] of blocks) {
        const merged = mergeChanges(rows, changes, host.idOf);
        shifted ||= merged.shifted;
        updated ||= merged.updated;
        if (merged.updated) blocks.set(key, merged.rows);
      }
      shifted ||= changes.some(
        (c) => c.add?.length || c.remove?.length || c.refresh,
      );
      if (updated) publish();
      if (shifted) {
        // Indexes moved: what is cached is shown until it is asked again.
        for (const key of blocks.keys()) stale.add(key);
        abort();
        ensure();
      }
    } else {
      let count = list.length;
      for (const change of changes) {
        list = mergeChanges(list, [change], host.idOf).rows;
        const gone = new Set((change.remove ?? []).map(String));
        list = list.filter((row) => !gone.has(host.idOf(row) ?? ''));
        const added = change.add ?? [];
        const ids = new Set(added.map((row) => host.idOf(row)));
        ids.delete(undefined);
        list = list.filter((row) => !ids.has(host.idOf(row)));
        list = data.addAt === 'end' ? [...list, ...added] : [...added, ...list];
        if (total !== undefined) total += list.length - count;
        count = list.length;
      }
      const cap = data.rollingBuffer;
      if (cap !== undefined && list.length > cap) {
        const dropped = list.length - cap;
        list = data.addAt === 'end' ? list.slice(dropped) : list.slice(0, cap);
        if (total !== undefined) total -= dropped;
      }
      publish();
      if (changes.some((c) => c.refresh)) restart();
    }
    notify();
  };

  let wait: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    clearTimeout(wait);
    wait = setTimeout(ensure, 60);
  };
  scroller.addEventListener('scroll', onScroll);
  retry.addEventListener('click', () => {
    error = undefined;
    ensure();
    notify();
  });
  const offSort = api.subscribe((state) => state.query.sort, restart);
  const stream = openStream(data, apply);

  const dispose = () => {
    disposed = true;
    clearTimeout(wait);
    clearTimeout(debounce);
    abort();
    stream();
    offSort();
    scroller.removeEventListener('scroll', onScroll);
    listeners.clear();
  };
  const sent = () => JSON.stringify(host.filters());
  let last = sent();
  let debounce: ReturnType<typeof setTimeout> | undefined;
  api.onDispose(dispose);
  // The element finishes wiring the server before the first request.
  queueMicrotask(restart);
  status.hidden = true;

  return {
    query: {
      getState,
      refresh() {
        restart();
        return Promise.resolve();
      },
      setPageSize: () => {},
      goToPage: () => {},
      getPageIndex: () => 0,
      getPageCount: () => 1,
      getPager: () => ({
        rangeLabel: '',
        pageLabel: '',
        canFirst: false,
        canPrevious: false,
        canNext: false,
        canLast: false,
      }),
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      dispose,
    },
    filtersChanged() {
      const now = sent();
      if (now === last) return;
      last = now;
      clearTimeout(debounce);
      debounce = setTimeout(restart, data.debounceMs ?? 250);
    },
    destroy() {
      dispose();
      status.remove();
      frame.removeAttribute('aria-busy');
    },
    ...(windowed && {
      rows: () => drawn,
      isPlaceholder: (row: object) => pending.has(row),
    }),
  };
}
