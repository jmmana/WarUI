import { handleSay } from './transfer-list-announcements.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { getIds } from './transfer-list-model.js';
import { handleServerFilter } from './transfer-list-remote.js';
import { handleRunWorker, handleSearchOpts, handleVisible } from './transfer-list-visible-entries.js';
import { handleViewOf, setView } from './transfer-list-filter-state.js';
import { transferFormat } from './transfer-messages.js';

/** Executes removeLastChip for WarTransferList. */
export function handleRemoveLastChip(host: TransferListHost, side: string): void {
  const chips = handleViewOf(host, side).chips;
  const field = Object.keys(chips)
    .filter((f) => (chips[f]?.length ?? 0) > 0)
    .at(-1);
  if (field)
    host.setChipFilter(side, field, (chips[field] ?? []).slice(0, -1));
}

/** Executes applyQuery for WarTransferList. */
export function applyQuery(host: TransferListHost, side: string, text: string): void {
  const internals = getTransferListInternals(host);
  internals.timers.delete(side);
  setView(host, side, { query: text });
  handleFire(host, 'searchchange', 'onSearchChange', { list: side, query: text });
  queueMicrotask(() => {
    const vars = {
      count: handleVisible(host, side).length,
      title: handleTitleOf(host, side),
    };
    const prevQ = internals.lastQuery.get(side) ?? '';
    if (text.trim() !== prevQ) {
      internals.lastQuery.set(side, text.trim());
      handleFire(host, 'search', '__none', {
        list: side,
        query: text.trim(),
        previousQuery: prevQ,
        matchCount: vars.count,
        source: internals.searchSource,
      });
    }
    if (host.filterAnnouncement)
      host.announce(
        transferFormat(host.filterAnnouncement, vars, host.locale),
      );
    else handleSay(host, 'filter', vars);
  });
  handleRunWorker(host, side, text.trim());
  if (host.dataSource && host.filterMode === 'server' && side === 'source')
    handleServerFilter(host, text.trim());
}

/** Executes input for WarTransferList. */
export function handleInput(host: TransferListHost, side: string, text: string): void {
  const internals = getTransferListInternals(host);
  internals.raw.set(side, text);
  handleFire(host, 'searchinput', 'onSearchInput', { list: side, query: text });
  const wait = handleSearchOpts(host, side).debounce ?? host.searchDebounce;
  const old = internals.timers.get(side);
  if (old) clearTimeout(old);
  if (wait > 0)
    internals.timers.set(
      side,
      setTimeout(() => applyQuery(host, side, text), wait),
    );
  else applyQuery(host, side, text);
  host.requestUpdate();
}

/** Executes flushSearch for WarTransferList. */
export function handleFlushSearch(host: TransferListHost, side = 'source'): void {
  const internals = getTransferListInternals(host);
  const timer = internals.timers.get(side);
  if (!timer) return;
  clearTimeout(timer);
  applyQuery(host, side, internals.raw.get(side) ?? '');
}

/** Executes clearSearch for WarTransferList. */
export function handleClearSearch(host: TransferListHost, side?: string): void {
  const internals = getTransferListInternals(host);
  for (const id of side ? [side] : ['source', ...getIds(host)]) {
    const timer = internals.timers.get(id);
    if (timer) clearTimeout(timer);
    internals.raw.set(id, '');
    applyQuery(host, id, '');
    handleFire(host, 'searchclear', 'onSearchClear', { list: id });
  }
  void host.updateComplete.then(() => {
    if (side)
      host.renderRoot
        .querySelector<HTMLElement>(`[data-side="${side}"] .search-input`)
        ?.focus();
  });
}
