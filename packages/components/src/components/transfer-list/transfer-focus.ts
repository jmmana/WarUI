import { transferRange, type TransferEntry, type TransferKey } from './transfer-model.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { isSelectable } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection, applySelection } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getSelectedMovable } from './transfer-commit.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Emits item double click. */
export function emitItemDoubleClick(host: WarTransferListHost, side: string, entry: TransferEntry): void {
    emitTransferEvent(host, 'itemdoubleclick',
      'onItemDoubleClick',
      { key: entry.key, side },
      [entry.key, side],
    );
    if (
      !(host.transferOnDoubleClick || host.doubleClickToMove) ||
      entry.disabled
    )
      return;
    const toSource = side !== 'source';
    const move: Move = host.multi
      ? { from: side, to: toSource ? 'source' : (host.ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    const sel = getSideSelection(host)[side] ?? [];
    const inSel = sel.some((k) => getCanonKey(host, k) === entry.canon);
    const keys =
      host.doubleClickScope === 'selection' && inSel
        ? getSelectedMovable(host, side)
        : [entry.key];
    void applyMoveKeys(host, keys, move, 'doubleClick', 'doubleClick');
  }

/** Applies focus move. */
export function applyFocusMove(host: WarTransferListHost, side: string, list: TransferEntry[], from: number, delta: number, extend: boolean): void {
    const ok = (e: TransferEntry | undefined): boolean =>
      Boolean(e) && (host.focusableWhenDisabled || !e?.disabled);
    let i = from + delta;
    if (host.wrapFocus && Math.abs(delta) === 1 && list.length)
      i = (i + list.length) % list.length;
    else i = Math.max(0, Math.min(list.length - 1, i));
    const dir = Math.sign(delta) || (i <= 0 ? 1 : -1);
    let guard = list.length;
    while (guard-- > 0 && list[i] && !ok(list[i])) {
      i += dir;
      if (host.wrapFocus && Math.abs(delta) === 1)
        i = (i + list.length) % list.length;
    }
    const target = list[i];
    if (!target || !ok(target)) return;
    host.focusInternal.set(side, target.canon);
    host.pendingFocus = { side, canon: target.canon };
    if (host.virtualization) {
      const h =
        host.itemHeight === 'dynamic'
          ? host.estimatedItemHeight
          : host.itemHeight;
      const top = host.scrollTopInternal.get(side) ?? 0;
      if (i * h < top) host.scrollTopInternal.set(side, i * h);
      else if ((i + 1) * h > top + host.listHeight)
        host.scrollTopInternal.set(side, (i + 1) * h - host.listHeight);
    }
    if (extend && host.selectionMode === 'multiple') {
      const anchor = host.anchor.get(side) ?? list[from]?.canon;
      host.anchor.set(side, anchor);
      applySelection(host, side,
        transferRange(list, anchor, target.canon, (e) => isSelectable(host, e)),
        'keyboard',
      );
    } else if (host.selectionFollowsFocus && isSelectable(host, target)) {
      host.anchor.set(side, target.canon);
      applySelection(host, side, [target.key], 'keyboard');
    }
    host.requestUpdate();
  }

/** Gets active element. */
export function getActiveElement(host: WarTransferListHost): Element | null {
    try {
      return host.shadowRoot?.activeElement ?? null;
    } catch {
      return null;
    }
  }

/** Moves the roving focus to one item. */
export function focusItem(host: WarTransferListHost, side: string, key: TransferKey): boolean {
    syncEntries(host);
    const list = getVisibleEntries(host, side);
    const at = list.findIndex((e) => e.canon === getCanonKey(host, key));
    if (at < 0) return false;
    applyFocusMove(host, side, list, at, 0, false);
    return true;
  }

/** Gets focus plan. */
export function getFocusPlan(host: WarTransferListHost, from: string, to: string, keys: readonly TransferKey[], trigger: string): { side: string; canon: unknown; button?: string } | undefined {
    const active = getActiveElement(host);
    if (!active && trigger === 'api') return undefined;
    const moved = new Set(keys.map((k) => getCanonKey(host, k)));
    const list = getVisibleEntries(host, from);
    const idx = list
      .map((e, i) => (moved.has(e.canon) ? i : -1))
      .filter((i) => i >= 0);
    const first = idx[0] ?? 0;
    const last = idx[idx.length - 1] ?? 0;
    const movedFocus =
      keys[0] === undefined ? undefined : { side: to, canon: getCanonKey(host, keys[0]) };
    const pick = (
      order: 'next' | 'previous',
    ): { side: string; canon: unknown } | undefined => {
      const after = list
        .slice(last + 1)
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const before = [...list.slice(0, first)]
        .reverse()
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const e = order === 'next' ? (after ?? before) : (before ?? after);
      return e ? { side: from, canon: e.canon } : movedFocus;
    };
    const mode = host.focusAfterTransfer;
    if (mode === 'moved') return movedFocus;
    if (mode === 'trigger') {
      const id = active?.getAttribute('data-button');
      const fallback = pick('next');
      if (id && fallback) return { ...fallback, button: id };
      return fallback;
    }
    return pick(mode === 'origin-previous' ? 'previous' : 'next');
  }

/** Sets moved mark. */
export function setMovedMark(host: WarTransferListHost, to: string, keys: readonly TransferKey[]): void {
    void to;
    for (const k of keys) host.moved.add(getCanonKey(host, k));
    setTimeout(() => {
      host.moved.clear();
      host.requestUpdate();
    }, host.animationDuration + 1000);
  }
