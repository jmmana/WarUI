import { transferRange, type TransferEntry, type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type TransferDirection, type TransferSelection } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getDescendants } from './transfer-tree.js';
import { isSelectable, getTranslation } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets side selection. */
export function getSideSelection(host: WarTransferListHost): TransferSelection {
    return host.selectedKeys ?? host.selection;
  }

/** The checked keys of one list, or of every list. */
export function getSelection(host: WarTransferListHost, side?: string): TransferKey[] | TransferSelection {
    const s = getSideSelection(host);
    if (side) return [...(s[side] ?? [])];
    const out: TransferSelection = {};
    for (const id of ['source', ...host.ids]) out[id] = [...(s[id] ?? [])];
    return out;
  }

/** Applies selection. */
export function applySelection(host: WarTransferListHost, side: string, keys: TransferKey[], trigger: string): boolean {
    const prev = getSideSelection(host)[side] ?? [];
    if (
      prev.length === keys.length &&
      prev.every((k, i) => getCanonKey(host, k) === getCanonKey(host, keys[i]))
    )
      return false;
    const next = {
      ...(getSelection(host) as TransferSelection),
      [side]: keys,
    };
    const had = new Set(prev.map((k) => getCanonKey(host, k)));
    const now = new Set(keys.map((k) => getCanonKey(host, k)));
    const added = keys.filter((k) => !had.has(getCanonKey(host, k)));
    const removed = prev.filter((k) => !now.has(getCanonKey(host, k)));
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
      lastInteracted: host.lastPick ?? added[added.length - 1],
    };
    if (host.selectedKeys === undefined) host.selection = next;
    if (host.announceCounts && trigger !== 'transfer')
      host.announce(getTranslation(host, 'selectedCount', { count: keys.length }));
    host.requestUpdate();
    emitTransferEvent(host, 'selectionchange', 'onSelectionChange', selDetail, [
      next,
      selDetail,
    ]);
    return true;
  }

/** Checks exactly these keys; unknown or disabled keys are reported. */
export function setSelection(host: WarTransferListHost, side: string, keys: readonly TransferKey[], trigger = 'api'): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
    const list = getEntriesFor(host, side);
    const map = new Map(list.map((e) => [e.canon, e]));
    const accepted: TransferKey[] = [];
    const ignored: TransferSkipped[] = [];
    for (const key of keys) {
      const e = map.get(getCanonKey(host, key));
      if (!e) ignored.push({ key, reason: 'unknown' });
      else if (e.disabled) ignored.push({ key, reason: 'disabled' });
      else if (e.locked && !host.lockedSelectable)
        ignored.push({ key, reason: 'locked' });
      else if (!accepted.some((a) => getCanonKey(host, a) === e.canon))
        accepted.push(e.key);
    }
    const next =
      host.selectionMode === 'single' ? accepted.slice(-1) : accepted;
    applySelection(host, side, next, trigger);
    return { accepted: next, ignored };
  }

/** Handles clear selection. */
export function applyClearSelection(host: WarTransferListHost, side?: string): void {
    for (const id of side ? [side] : ['source', ...host.ids])
      applySelection(host, id, [], 'api');
  }

/** Checks every selectable item of a list (the visible ones by default). */
export function applySelectAll(host: WarTransferListHost, side = 'source'): void {
    if (host.selectionMode === 'single') return;
    if (host.selectAllMode === 'all-matching' && side === 'source') {
      host.isAllMatching = true;
      host.excluded.clear();
    }
    const pool =
      host.selectAllScope === 'all'
        ? getEntriesFor(host, side)
        : getVisibleEntries(host, side);
    const keep = host.preserveSelectionOnFilter
      ? (getSideSelection(host)[side] ?? [])
      : [];
    const keys = [...keep];
    for (const e of pool)
      if (isSelectable(host, e) && !keys.some((k) => getCanonKey(host, k) === e.canon))
        keys.push(e.key);
    applySelection(host, side, keys, 'api');
  }

/** Applies pick. */
export function applyPick(host: WarTransferListHost, side: string, entry: TransferEntry, mods: { shift: boolean; additive: boolean; toggle: boolean }): void {
    host.lastPick = entry.key;
    if (entry.disabled) {
      emitTransferEvent(host, 'disableditemclick',
        'onDisabledItemClick',
        { key: entry.key, reason: entry.reason },
        [entry.key, entry.reason],
      );
      return;
    }
    if (!isSelectable(host, entry)) return;
    const cur = (getSideSelection(host)[side] ?? []).slice();
    const has = cur.some((k) => getCanonKey(host, k) === entry.canon);
    const anchor = host.anchor.get(side);
    const multi = host.selectionMode === 'multiple';
    let next: TransferKey[];
    if (multi && mods.shift && host.rangeSelection && anchor !== undefined) {
      const range = transferRange(
        getVisibleEntries(host, side),
        anchor,
        entry.canon,
        (e) => isSelectable(host, e),
      );
      next = mods.additive
        ? [
            ...cur,
            ...range.filter((k) => !cur.some((c) => getCanonKey(host, c) === getCanonKey(host, k))),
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
        ? cur.filter((k) => getCanonKey(host, k) !== entry.canon)
        : [...cur, entry.key];
    if (!mods.shift) host.anchor.set(side, entry.canon);
    host.focusInternal.set(side, entry.canon);
    if (host.treeMode && multi) next = applyCascade(host, side, next, entry);
    applySelection(host, side, next, 'user');
  }

/** Applies cascade. */
export function applyCascade(host: WarTransferListHost, side: string, next: TransferKey[], entry: TransferEntry): TransferKey[] {
    if (host.checkStrictly || host.cascadeCheck === 'none') return next;
    const here = new Map(getEntriesFor(host, side).map((e) => [e.canon, e]));
    const on = new Set(next.map((k) => getCanonKey(host, k)));
    const checked = on.has(entry.canon);
    const ok = (c: unknown): boolean => {
      const e = here.get(c);
      return Boolean(e && isSelectable(host, e));
    };
    if (host.cascadeCheck === 'down' || host.cascadeCheck === 'both')
      for (const d of getDescendants(host, entry.canon))
        if (ok(d)) {
          if (checked) on.add(d);
          else on.delete(d);
        }
    if (host.cascadeCheck === 'up' || host.cascadeCheck === 'both')
      for (
        let p = host.tree.get(entry.canon)?.parent;
        p !== undefined;
        p = host.tree.get(p)?.parent
      ) {
        const kids = (host.tree.get(p)?.children ?? []).filter(ok);
        if (!ok(p)) continue;
        if (kids.length && kids.every((c) => on.has(c))) on.add(p);
        else on.delete(p);
      }
    return [...here.values()].filter((e) => on.has(e.canon)).map((e) => e.key);
  }

/** Gets check state. */
export function getCheckState(host: WarTransferListHost, side: string, e: TransferEntry): 'all' | 'some' | 'none' {
    const kids = getDescendants(host, e.canon);
    if (!kids.length) return 'none';
    const here = new Set(getEntriesFor(host, side).map((x) => x.canon));
    const sel = new Set((getSideSelection(host)[side] ?? []).map((k) => getCanonKey(host, k)));
    const leaves = kids.filter(
      (c) => here.has(c) && !host.tree.get(c)?.children.length,
    );
    const n = leaves.filter((c) => sel.has(c)).length;
    return n === 0 ? 'none' : n === leaves.length ? 'all' : 'some';
  }

/** Resolves move. */
export function resolveMove(host: WarTransferListHost, move: Move): {
    from: string;
    to: string;
    direction: TransferDirection | undefined;
  } {
    if (typeof move === 'object')
      return {
        ...move,
        direction:
          move.to === 'source'
            ? 'toSource'
            : move.from === 'source'
              ? 'toTarget'
              : undefined,
      };
    const t = host.ids[0] ?? 'target';
    return move === 'toTarget'
      ? { from: 'source', to: t, direction: move }
      : { from: t, to: 'source', direction: move };
  }

/** Tells whether direction allowed. */
export function isDirectionAllowed(host: WarTransferListHost, direction: TransferDirection | undefined): boolean {
    return (
      host.transferDirection === 'both' ||
      direction === undefined ||
      direction === host.transferDirection
    );
  }
