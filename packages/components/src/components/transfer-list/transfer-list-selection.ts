import type { TransferSelection } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleT } from './transfer-list-messages.js';
import { getIds, handleC, handleEnsure, handleEntriesFor, handleFindSide, handleSideOf } from './transfer-list-model.js';
import { handleDescendants } from './transfer-list-tree-groups.js';
import { handleFilterOf } from './transfer-list-filter-state.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import { transferRange } from './transfer-model.js';
import type { TransferEntry, TransferKey, TransferSkipped } from './transfer-model.js';

/** Executes selectable for WarTransferList. */
export function handleSelectable(host: TransferListHost, e: TransferEntry): boolean {
  return (
    !e.disabled && !host.disabled && (!e.locked || host.lockedSelectable)
  );
}

/** Executes selectBy for WarTransferList. */
export function handleSelectBy(host: TransferListHost, ids: readonly TransferKey[], o: { list?: string; mode?: 'replace' | 'add' | 'toggle' } = {},): TransferKey[] {
  handleEnsure(host);
  const first = ids[0];
  const side = o.list
    ? handleSideOf(host, o.list)
    : ((first !== undefined ? handleFindSide(host, first) : undefined) ?? 'source');
  const cur = handleSel(host)[side] ?? [];
  const has = new Set(cur.map((k) => handleC(host, k)));
  let next: TransferKey[];
  if (o.mode === 'add')
    next = [...cur, ...ids.filter((k) => !has.has(handleC(host, k)))];
  else if (o.mode === 'toggle') {
    const flip = new Set(ids.map((k) => handleC(host, k)));
    next = [
      ...cur.filter((k) => !flip.has(handleC(host, k))),
      ...ids.filter((k) => !has.has(handleC(host, k))),
    ];
  } else next = [...ids];
  const accepted = host.setSelection(side, next, 'api').accepted;
  return accepted;
}

/** Executes selectRange for WarTransferList. */
export function handleSelectRange(host: TransferListHost, side: string, fromKey: TransferKey, toKey: TransferKey,): TransferKey[] {
  handleEnsure(host);
  const list = handleVisible(host, side);
  const keys = transferRange(list, handleC(host, fromKey), handleC(host, toKey), (e) =>
    handleSelectable(host, e),
  );
  handleCommitSelection(host, side, keys, 'api');
  return keys;
}

/** Executes pruneSelection for WarTransferList. */
export function handlePruneSelection(host: TransferListHost): void {
  for (const side of ['source', ...getIds(host)]) {
    const cur = handleSel(host)[side] ?? [];
    if (!cur.length) continue;
    const ok = new Map(handleEntriesFor(host, side).map((e) => [e.canon, e]));
    const keep = cur.filter((k) => {
      const e = ok.get(handleC(host, k));
      return e && handleSelectable(host, e);
    });
    if (keep.length !== cur.length) handleCommitSelection(host, side, keep, 'data');
  }
}

/** Executes pruneToVisible for WarTransferList. */
export function handlePruneToVisible(host: TransferListHost): void {
  for (const side of ['source', ...getIds(host)]) {
    const vis = new Set(handleVisible(host, side).map((e) => e.canon));
    const cur = handleSel(host)[side] ?? [];
    const keep = cur.filter((k) => vis.has(handleC(host, k)));
    if (keep.length !== cur.length)
      handleCommitSelection(host, side, keep, 'filter');
  }
}

/** Computes selectedCount for WarTransferList. */
export function getSelectedCount(host: TransferListHost): number {
  const internals = getTransferListInternals(host);
  if (internals.allMatching)
    return (internals.total ?? host.items.length) - internals.excluded.size;
  return (handleSel(host)['source'] ?? []).length;
}

/** Executes getSelectionDescriptor for WarTransferList. */
export function getSelectionDescriptor(host: TransferListHost): { mode: string; filter: string; excludedKeys: TransferKey[]; } {
  const internals = getTransferListInternals(host);
  return {
    mode: internals.allMatching ? 'all-matching' : 'loaded',
    filter: handleFilterOf(host, 'source'),
    excludedKeys: [...internals.excluded],
  };
}

/** Executes sel for WarTransferList. */
export function handleSel(host: TransferListHost): TransferSelection {
  const internals = getTransferListInternals(host);
  return host.selectedKeys ?? internals.selection;
}

/** Executes getSelection for WarTransferList. */
export function getSelection(host: TransferListHost, side?: string): TransferKey[] | TransferSelection {
  const s = handleSel(host);
  if (side) return [...(s[side] ?? [])];
  const out: TransferSelection = {};
  for (const id of ['source', ...getIds(host)]) out[id] = [...(s[id] ?? [])];
  return out;
}

/** Executes commitSelection for WarTransferList. */
export function handleCommitSelection(host: TransferListHost, side: string, keys: TransferKey[], trigger: string,): boolean {
  const internals = getTransferListInternals(host);
  const prev = handleSel(host)[side] ?? [];
  if (
    prev.length === keys.length &&
    prev.every((k, i) => handleC(host, k) === handleC(host, keys[i]))
  )
    return false;
  const next = {
    ...(host.getSelection() as TransferSelection),
    [side]: keys,
  };
  const had = new Set(prev.map((k) => handleC(host, k)));
  const now = new Set(keys.map((k) => handleC(host, k)));
  const added = keys.filter((k) => !had.has(handleC(host, k)));
  const removed = prev.filter((k) => !now.has(handleC(host, k)));
  const selDetail = {
    selection: next,
    side,
    keys,
    trigger,
    list: side,
    selected: keys,
    added,
    removed,
    cause: trigger,
    lastInteracted: internals.lastPick ?? added[added.length - 1],
  };
  if (host.selectedKeys === undefined) internals.selection = next;
  if (host.announceCounts && trigger !== 'transfer')
    host.announce(handleT(host, 'selectedCount', { count: keys.length }));
  host.requestUpdate();
  handleFire(host, 'selectionchange', 'onSelectionChange', selDetail, [
    next,
    selDetail,
  ]);
  return true;
}

/** Executes setSelection for WarTransferList. */
export function setSelection(host: TransferListHost, side: string, keys: readonly TransferKey[], trigger = 'api',): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
  const list = handleEntriesFor(host, side);
  const map = new Map(list.map((e) => [e.canon, e]));
  const accepted: TransferKey[] = [];
  const ignored: TransferSkipped[] = [];
  for (const key of keys) {
    const e = map.get(handleC(host, key));
    if (!e) ignored.push({ key, reason: 'unknown' });
    else if (e.disabled) ignored.push({ key, reason: 'disabled' });
    else if (e.locked && !host.lockedSelectable)
      ignored.push({ key, reason: 'locked' });
    else if (!accepted.some((a) => handleC(host, a) === e.canon))
      accepted.push(e.key);
  }
  const next =
    host.selectionMode === 'single' ? accepted.slice(-1) : accepted;
  handleCommitSelection(host, side, next, trigger);
  return { accepted: next, ignored };
}

/** Executes clearSelection for WarTransferList. */
export function handleClearSelection(host: TransferListHost, side?: string): void {
  for (const id of side ? [side] : ['source', ...getIds(host)])
    handleCommitSelection(host, id, [], 'api');
}

/** Executes selectAll for WarTransferList. */
export function handleSelectAll(host: TransferListHost, side = 'source'): void {
  const internals = getTransferListInternals(host);
  if (host.selectionMode === 'single') return;
  if (host.selectAllMode === 'all-matching' && side === 'source') {
    internals.allMatching = true;
    internals.excluded.clear();
  }
  const pool =
    host.selectAllScope === 'all'
      ? handleEntriesFor(host, side)
      : handleVisible(host, side);
  const keep = host.preserveSelectionOnFilter
    ? (handleSel(host)[side] ?? [])
    : [];
  const keys = [...keep];
  for (const e of pool)
    if (handleSelectable(host, e) && !keys.some((k) => handleC(host, k) === e.canon))
      keys.push(e.key);
  handleCommitSelection(host, side, keys, 'api');
}

/** Executes pick for WarTransferList. */
export function handlePick(host: TransferListHost, side: string, entry: TransferEntry, mods: { shift: boolean; additive: boolean; toggle: boolean },): void {
  const internals = getTransferListInternals(host);
  internals.lastPick = entry.key;
  if (entry.disabled) {
    handleFire(host, 
      'disableditemclick',
      'onDisabledItemClick',
      { key: entry.key, reason: entry.reason },
      [entry.key, entry.reason],
    );
    return;
  }
  if (!handleSelectable(host, entry)) return;
  const cur = (handleSel(host)[side] ?? []).slice();
  const has = cur.some((k) => handleC(host, k) === entry.canon);
  const anchor = internals.anchor.get(side);
  const multi = host.selectionMode === 'multiple';
  let next: TransferKey[];
  if (multi && mods.shift && host.rangeSelection && anchor !== undefined) {
    const range = transferRange(
      handleVisible(host, side),
      anchor,
      entry.canon,
      (e) => handleSelectable(host, e),
    );
    next = mods.additive
      ? [
          ...cur,
          ...range.filter((k) => !cur.some((c) => handleC(host, c) === handleC(host, k))),
        ]
      : range;
  } else if (!multi) next = has ? [] : [entry.key];
  else if (
    host.rowClickBehavior === 'replace' &&
    !mods.additive &&
    !mods.toggle
  )
    next = [entry.key];
  else
    next = has
      ? cur.filter((k) => handleC(host, k) !== entry.canon)
      : [...cur, entry.key];
  if (!mods.shift) internals.anchor.set(side, entry.canon);
  internals.focus.set(side, entry.canon);
  if (host.treeMode && multi) next = handleCascade(host, side, next, entry);
  handleCommitSelection(host, side, next, 'user');
}

/** Executes cascade for WarTransferList. */
export function handleCascade(host: TransferListHost, side: string, next: TransferKey[], entry: TransferEntry,): TransferKey[] {
  const internals = getTransferListInternals(host);
  if (host.checkStrictly || host.cascadeCheck === 'none') return next;
  const here = new Map(handleEntriesFor(host, side).map((e) => [e.canon, e]));
  const on = new Set(next.map((k) => handleC(host, k)));
  const checked = on.has(entry.canon);
  const ok = (c: unknown): boolean => {
    const e = here.get(c);
    return Boolean(e && handleSelectable(host, e));
  };
  if (host.cascadeCheck === 'down' || host.cascadeCheck === 'both')
    for (const d of handleDescendants(host, entry.canon))
      if (ok(d)) {
        if (checked) on.add(d);
        else on.delete(d);
      }
  if (host.cascadeCheck === 'up' || host.cascadeCheck === 'both')
    for (
      let p = internals.tree.get(entry.canon)?.parent;
      p !== undefined;
      p = internals.tree.get(p)?.parent
    ) {
      const kids = (internals.tree.get(p)?.children ?? []).filter(ok);
      if (!ok(p)) continue;
      if (kids.length && kids.every((c) => on.has(c))) on.add(p);
      else on.delete(p);
    }
  return [...here.values()].filter((e) => on.has(e.canon)).map((e) => e.key);
}

/** Executes checkState for WarTransferList. */
export function handleCheckState(host: TransferListHost, side: string, e: TransferEntry): 'all' | 'some' | 'none' {
  const internals = getTransferListInternals(host);
  const kids = handleDescendants(host, e.canon);
  if (!kids.length) return 'none';
  const here = new Set(handleEntriesFor(host, side).map((x) => x.canon));
  const sel = new Set((handleSel(host)[side] ?? []).map((k) => handleC(host, k)));
  const leaves = kids.filter(
    (c) => here.has(c) && !internals.tree.get(c)?.children.length,
  );
  const n = leaves.filter((c) => sel.has(c)).length;
  return n === 0 ? 'none' : n === leaves.length ? 'all' : 'some';
}
