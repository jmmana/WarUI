import { emitAnnouncement } from './transfer-dnd-rules.js';
import { getServerFilter } from './transfer-load-actions.js';
import { emitTransferEvent } from './transfer-events.js';
import { getNormalizeOptions, getSideTitle } from './transfer-locale.js';
import { transferNormalize, transferPath, type TransferEntry } from './transfer-model.js';
import { transferFormat } from './transfer-messages.js';
import { transferMatchEntry, type TransferSearchOptions } from './transfer-search.js';
import { type TransferFilterState } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { getSideView, getSideFilter, setSideView, syncAfterView } from './transfer-view.js';
import { getVisibleEntries } from './transfer-visible.js';
import type { WarTransferListHost } from './transfer-host.js';

/** The state of every list's search, chips and sort; versioned. */
export function getFilterState(host: WarTransferListHost): TransferFilterState {
    const out: TransferFilterState = { version: 1 };
    for (const side of ['source', ...host.ids]) {
      const v = getSideView(host, side);
      out[side] = { ...v, query: getSideFilter(host, side) };
    }
    return out;
  }

/** Replaces the filter state (emits only when the state is controlled). */
export function setFilterState(host: WarTransferListHost, state: TransferFilterState): void {
    if (host.filterState === undefined) {
      for (const side of Object.keys(state)) {
        const v = state[side];
        if (v && typeof v === 'object') {
          host.view[side] = { ...v };
          host.viewTouched.add(side);
          host.raw.delete(side);
        }
      }
      syncAfterView(host);
    }
    emitTransferEvent(host, 'filterstatechange', 'onFilterStateChange', { state }, [state]);
  }

/** Gets search options. */
export function getSearchOptions(host: WarTransferListHost, side: string): TransferSearchOptions {
    const own = side === 'source' ? host.sourceSearch : host.targetSearch;
    const sens = host.searchSensitivity;
    return {
      locale: host.searchLocale ?? host.sortLocale ?? host.loc,
      ...(sens
        ? {
            caseSensitive: sens === 'case' || sens === 'variant',
            ignoreDiacritics: sens === 'base' || sens === 'case',
          }
        : {}),
      ...host.searchOptions,
      ...own,
      ...getSideView(host, side).options,
    };
  }

/** Tells whether entry passing. */
export function isEntryPassing(host: WarTransferListHost, side: string, e: TransferEntry): boolean {
    const q = getSideFilter(host, side).trim();
    const opts = getSearchOptions(host, side);
    if (q && host.filterStrategy === 'worker') {
      const w = host.workerResult.get(side);
      if (w && w.query === q)
        return w.keys.has(e.canon) && isChipPassing(host, side, e);
      if (!host.isWorkerFailed) return true;
    }
    if (q && host.filterFn) {
      host.filterCalls++;
      return host.filterFn(e.item, q) && isChipPassing(host, side, e);
    }
    if (q) {
      const base = transferMatchEntry(e, q, opts);
      const pred = host.filterPredicate;
      if (pred) {
        const terms = q.split(/\s+/).filter(Boolean);
        const ok = pred(e.item, q, {
          list: side,
          normalizedQuery: q.toLowerCase(),
          terms,
          locale: opts.locale,
          fields: opts.fields ?? ['label'],
        });
        const mode = host.filterPredicateMode;
        if (
          !(mode === 'replace' ? ok : mode === 'and' ? base && ok : base || ok)
        )
          return false;
      } else if (!base) return false;
    }
    for (const [field, values] of Object.entries(getSideView(host, side).chips)) {
      if (!values.length) continue;
      const v = transferPath(e.item, field);
      if (!values.some((x) => getCanonKey(host, x) === getCanonKey(host, v))) return false;
    }
    return true;
  }

/** Tells whether chip passing. */
export function isChipPassing(host: WarTransferListHost, side: string, e: TransferEntry): boolean {
    for (const [field, values] of Object.entries(getSideView(host, side).chips)) {
      if (!values.length) continue;
      const v = transferPath(e.item, field);
      if (!values.some((x) => getCanonKey(host, x) === getCanonKey(host, v))) return false;
    }
    return true;
  }

/** Syncs worker filter. */
export function syncWorkerFilter(host: WarTransferListHost, side: string, q: string): void {
    if (host.filterStrategy !== 'worker' || !host.workerFilterFactory || !q)
      return;
    try {
      host.worker ??= host.workerFilterFactory();
      const w = host.worker;
      const id = ++host.workerId;
      const entries = getEntriesFor(host, side);
      w.onmessage = (ev) => {
        if (ev.data.id !== host.workerId) return;
        host.workerResult.set(side, {
          query: q,
          keys: new Set(ev.data.matches.map((i) => entries[i]?.canon)),
        });
        host.rev++;
        host.requestUpdate();
      };
      w.onerror = (err) => {
        host.isWorkerFailed = host.workerFallback;
        host.onWorkerError?.(err);
        host.rev++;
        host.requestUpdate();
      };
      w.postMessage({ id, query: q, labels: entries.map((e) => e.label) });
    } catch (err) {
      host.isWorkerFailed = host.workerFallback;
      host.onWorkerError?.(err);
    }
  }

/** Gets worker signature. */
export function getWorkerSignature(host: WarTransferListHost, side: string): string {
    const r = host.workerResult.get(side);
    return r ? `${r.query}:${r.keys.size}` : '';
  }

/** Applies query. */
export function applyQuery(host: WarTransferListHost, side: string, text: string): void {
    host.timers.delete(side);
    setSideView(host, side, { query: text });
    emitTransferEvent(host, 'searchchange', 'onSearchChange', { list: side, query: text });
    queueMicrotask(() => {
      const vars = {
        count: getVisibleEntries(host, side).length,
        title: getSideTitle(host, side),
      };
      const prevQ = host.lastQuery.get(side) ?? '';
      if (text.trim() !== prevQ) {
        host.lastQuery.set(side, text.trim());
        emitTransferEvent(host, 'search', '__none', {
          list: side,
          query: text.trim(),
          previousQuery: prevQ,
          matchCount: vars.count,
          source: host.searchSource,
        });
      }
      if (host.filterAnnouncement)
        host.announce(
          transferFormat(host.filterAnnouncement, vars, host.locale),
        );
      else emitAnnouncement(host, 'filter', vars);
    });
    syncWorkerFilter(host, side, text.trim());
    if (host.dataSource && host.filterMode === 'server' && side === 'source')
      getServerFilter(host, text.trim());
  }

/** Handles search input. */
export function handleSearchInput(host: WarTransferListHost, side: string, text: string): void {
    host.raw.set(side, text);
    emitTransferEvent(host, 'searchinput', 'onSearchInput', { list: side, query: text });
    const wait = getSearchOptions(host, side).debounce ?? host.searchDebounce;
    const old = host.timers.get(side);
    if (old) clearTimeout(old);
    if (wait > 0)
      host.timers.set(
        side,
        setTimeout(() => applyQuery(host, side, text), wait),
      );
    else applyQuery(host, side, text);
    host.requestUpdate();
  }

/** Applies a pending debounced query now. */
export function applyFlushSearch(host: WarTransferListHost, side = 'source'): void {
    const timer = host.timers.get(side);
    if (!timer) return;
    clearTimeout(timer);
    applyQuery(host, side, host.raw.get(side) ?? '');
  }

/** Empties the search of one list, or of all of them. */
export function applyClearSearch(host: WarTransferListHost, side?: string): void {
    for (const id of side ? [side] : ['source', ...host.ids]) {
      const timer = host.timers.get(id);
      if (timer) clearTimeout(timer);
      host.raw.set(id, '');
      applyQuery(host, id, '');
      emitTransferEvent(host, 'searchclear', 'onSearchClear', { list: id });
    }
    void host.updateComplete.then(() => {
      if (side)
        host.renderRoot
          .querySelector<HTMLElement>(`[data-side="${side}"] .search-input`)
          ?.focus();
    });
  }

/** Loads remote query. */
export function loadRemoteQuery(host: WarTransferListHost, side: string): void {
    if (host.filterMode !== 'server' || !host.dataProvider) return;
    host.aborts.get(side)?.abort();
    const ctl = new AbortController();
    host.aborts.set(side, ctl);
    const v = getSideView(host, side);
    void host.dataProvider(side, {
      query: getSideFilter(host, side),
      chips: v.chips,
      sort: v.sort,
      offset: 0,
      limit: host.pageSize,
      signal: ctl.signal,
    }).then(
      (r) => {
        if (ctl.signal.aborted || host.aborts.get(side) !== ctl) return;
        const known = transferNormalize(r.items, getNormalizeOptions(host));
        const fresh = known.entries.map((e) => host.byCanon.get(e.canon) ?? e);
        for (const e of fresh)
          if (!host.byCanon.has(e.canon)) host.byCanon.set(e.canon, e);
        host.remote.set(side, fresh);
        host.rev++;
        host.remoteTotal.set(side, r.total ?? fresh.length);
        host.requestUpdate();
      },
      () => undefined,
    );
  }

/** Re-runs the filters of one list or of all lists. */
export function applyRefilter(host: WarTransferListHost, side?: string): void {
    void side;
    host.requestUpdate();
  }
