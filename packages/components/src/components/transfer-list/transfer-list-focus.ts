import type { Move } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, getMulti, handleC, handleEnsure, handleFindSide } from './transfer-list-model.js';
import { handleScrollTo } from './transfer-list-scrolling.js';
import { handleCommitSelection, handleSel, handleSelectable } from './transfer-list-selection.js';
import { handleSelectedMovable } from './transfer-list-move.js';
import { syncRefreshShown } from './transfer-list-validation-run.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import { transferRange } from './transfer-model.js';
import type { TransferEntry, TransferKey } from './transfer-model.js';

/** Executes dbl for WarTransferList. */
export function handleDbl(host: TransferListHost, side: string, entry: TransferEntry): void {
  handleFire(host, 
    'itemdoubleclick',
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
  const move: Move = getMulti(host)
    ? { from: side, to: toSource ? 'source' : (getIds(host)[0] ?? 'target') }
    : toSource
      ? 'toSource'
      : 'toTarget';
  const sel = handleSel(host)[side] ?? [];
  const inSel = sel.some((k) => handleC(host, k) === entry.canon);
  const keys =
    host.doubleClickScope === 'selection' && inSel
      ? handleSelectedMovable(host, side)
      : [entry.key];
  void host.moveKeys(keys, move, 'doubleClick', 'doubleClick');
}

/** Executes focusMove for WarTransferList. */
export function focusMove(host: TransferListHost, side: string, list: TransferEntry[], from: number, delta: number, extend: boolean,): void {
  const internals = getTransferListInternals(host);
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
  internals.focus.set(side, target.canon);
  internals.pendingFocus = { side, canon: target.canon };
  if (host.virtualization) {
    const h =
      host.itemHeight === 'dynamic'
        ? host.estimatedItemHeight
        : host.itemHeight;
    const top = internals.scrollTop.get(side) ?? 0;
    if (i * h < top) internals.scrollTop.set(side, i * h);
    else if ((i + 1) * h > top + host.listHeight)
      internals.scrollTop.set(side, (i + 1) * h - host.listHeight);
  }
  if (extend && host.selectionMode === 'multiple') {
    const anchor = internals.anchor.get(side) ?? list[from]?.canon;
    internals.anchor.set(side, anchor);
    handleCommitSelection(host, 
      side,
      transferRange(list, anchor, target.canon, (e) => handleSelectable(host, e)),
      'keyboard',
    );
  } else if (host.selectionFollowsFocus && handleSelectable(host, target)) {
    internals.anchor.set(side, target.canon);
    handleCommitSelection(host, side, [target.key], 'keyboard');
  }
  host.requestUpdate();
}

/** Executes active for WarTransferList. */
export function handleActive(host: TransferListHost): Element | null {
  try {
    return host.shadowRoot?.activeElement ?? null;
  } catch {
    return null;
  }
}

/** Executes focusItem for WarTransferList. */
export function focusItem(host: TransferListHost, side: string, key: TransferKey): boolean {
  handleEnsure(host);
  const list = handleVisible(host, side);
  const at = list.findIndex((e) => e.canon === handleC(host, key));
  if (at < 0) return false;
  focusMove(host, side, list, at, 0, false);
  return true;
}

/** Executes focusPlan for WarTransferList. */
export function focusPlan(host: TransferListHost, from: string, to: string, keys: readonly TransferKey[], trigger: string,): { side: string; canon: unknown; button?: string } | undefined {
  const active = handleActive(host);
  if (!active && trigger === 'api') return undefined;
  const moved = new Set(keys.map((k) => handleC(host, k)));
  const list = handleVisible(host, from);
  const idx = list
    .map((e, i) => (moved.has(e.canon) ? i : -1))
    .filter((i) => i >= 0);
  const first = idx[0] ?? 0;
  const last = idx[idx.length - 1] ?? 0;
  const movedFocus =
    keys[0] === undefined ? undefined : { side: to, canon: handleC(host, keys[0]) };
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

/** Executes focusId for WarTransferList. */
export async function focusId(host: TransferListHost, id: TransferKey, o: { preventScroll?: boolean; select?: boolean } = {},): Promise<boolean> {
  const side = handleFindSide(host, id);
  if (!side || !host.focusItem(side, id)) return false;
  if (o.select) host.setSelection(side, [id], 'api');
  await host.updateComplete;
  if (!o.preventScroll) await handleScrollTo(host, id, { align: 'nearest' });
  return true;
}

/** Executes focusedItem for WarTransferList. */
export function handleFocusedItem(host: TransferListHost): { id: TransferKey; list: string } | undefined {
  const a = handleActive(host);
  const row = a?.closest<HTMLElement>('.item');
  const side =
    a?.closest('[data-side]')?.getAttribute('data-side') ?? undefined;
  if (!row || !side) return undefined;
  const e = handleVisible(host, side)[Number(row.dataset['index'])];
  return e ? { id: e.key, list: side } : undefined;
}

/** Handles onFocusOut callback for WarTransferList. */
export function handleFocusOut(host: TransferListHost, ev: FocusEvent): void {
  const internals = getTransferListInternals(host);
  const to = ev.relatedTarget as Node | null;
  if (to && (host.contains(to) || host.shadowRoot?.contains(to))) return;
  internals.touched = true;
  syncRefreshShown(host, 'blur');
  host.requestUpdate();
  handleFire(host, 'blur', 'onBlur', { value: host.getValue() });
}
