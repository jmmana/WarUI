import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleT } from './transfer-list-messages.js';
import { handleCount, handleEntriesFor } from './transfer-list-model.js';
import { handleSel } from './transfer-list-selection.js';
import { getMaxN, getMinN } from './transfer-list-validation-state.js';
import { handlePasses, handleVisible } from './transfer-list-visible-entries.js';
import { hasFilter } from './transfer-list-filter-state.js';
import { transferFormat } from './transfer-messages.js';
import type { TransferEntry } from './transfer-model.js';

/** Executes searchEnabled for WarTransferList. */
export function handleSearchEnabled(host: TransferListHost, side: string): boolean {
  const own = side === 'source' ? host.sourceSearch : host.targetSearch;
  return own?.enabled ?? host.searchOptions?.enabled ?? host.searchable;
}

/** Executes emptyReason for WarTransferList. */
export function handleEmptyReason(host: TransferListHost, side: string, total: number): string {
  if (total > 0) return 'noMatches';
  return side === 'source' && host.items.length > 0
    ? 'allTransferred'
    : 'noData';
}

/** Executes emptyLabel for WarTransferList. */
export function handleEmptyLabel(host: TransferListHost, side: string, reason: string): string {
  const e = host.emptyText;
  if (typeof e === 'string') return e;
  const own = e?.[side] ?? (side !== 'source' ? e?.['target'] : undefined);
  if (typeof own === 'string') return own;
  if (own)
    return (
      own[reason] ?? handleT(host, reason === 'noMatches' ? 'noResults' : 'empty')
    );
  const generic = e?.[reason];
  return typeof generic === 'string'
    ? generic
    : handleT(host, reason === 'noMatches' ? 'noResults' : 'empty');
}

/** Executes counterText for WarTransferList. */
export function handleCounterText(host: TransferListHost, side: string): string {
  const c = {
    checked: (handleSel(host)[side] ?? []).length,
    total: handleEntriesFor(host, side).length,
    visible: handleVisible(host, side).length,
  };
  const f = host.counterFormat;
  if (typeof f === 'function') return f(c);
  return transferFormat(f ?? '{checked}/{total}', c);
}

/** Executes titleOf for WarTransferList. */
export function handleTitleOf(host: TransferListHost, side: string): string {
  if (host.titles?.length) {
    if (side === 'source') return host.titles[0] ?? handleT(host, 'sourceTitle');
    const own = host.targets?.find((b) => b.id === side)?.title;
    return own ?? host.titles[1] ?? handleT(host, 'targetTitle');
  }
  if (side === 'source') return host.sourceTitle ?? handleT(host, 'sourceTitle');
  const t = host.targets?.find((b) => b.id === side);
  return t?.title ?? host.targetTitle ?? handleT(host, 'targetTitle');
}

/** Executes fmt for WarTransferList. */
export function handleFmt(host: TransferListHost, key: string): string {
  return handleT(host, key, {
    min: getMinN(host) ?? '',
    max: getMaxN(host) ?? '',
    count: handleCount(host),
    label: host.getAttribute('aria-label') ?? host.name ?? '',
  });
}

/** Executes getCounts for WarTransferList. */
export function getCounts(host: TransferListHost, side: string): Record<string, number | boolean> {
  const internals = getTransferListInternals(host);
  const total =
    host.filterMode === 'server' && internals.remoteTotal.has(side)
      ? (internals.remoteTotal.get(side) ?? 0)
      : handleEntriesFor(host, side).length;
  const visible = handleVisible(host, side).length;
  const pinned = [...(internals.pinned.get(side) ?? [])].filter(
    (k) =>
      !handlePasses(host, 
        side,
        internals.byCanon.get(k) ?? ({ label: '', item: k } as TransferEntry),
      ),
  ).length;
  return {
    visible,
    total,
    selected: (handleSel(host)[side] ?? []).length,
    pinned,
    filtered: hasFilter(host, side),
  };
}

/** Executes countText for WarTransferList. */
export function handleCountText(host: TransferListHost, side: string): string {
  const c = host.getCounts(side);
  const f = host.countFormat;
  if (typeof f === 'function') return f(c);
  const template = f ?? (c['filtered'] ? '{visible} / {total}' : '{total}');
  return transferFormat(host.messages?.['countTemplate'] ?? template, {
    visible: c['visible'] as number,
    total: c['total'] as number,
    selected: c['selected'] as number,
  });
}
