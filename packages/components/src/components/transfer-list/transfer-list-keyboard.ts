import type { Move } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import { focusMove } from './transfer-list-focus.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleGrabKey } from './transfer-list-keyboard-grab.js';
import { getIds, getMulti } from './transfer-list-model.js';
import { handleSelectedMovable } from './transfer-list-move.js';
import { canReorder, handleReorder } from './transfer-list-reorder.js';
import { handlePick } from './transfer-list-selection.js';
import { isRtl } from './transfer-list-theme.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferEntry } from './transfer-model.js';

/** Executes getTypeAheadBuffer for WarTransferList. */
export function getTypeAheadBuffer(host: TransferListHost): string {
  const internals = getTransferListInternals(host);
  return Date.now() - internals.typedAt > host.typeAheadTimeout
    ? ''
    : internals.typed;
}

/** Resolves the move that carries the focused panel's items across. */
export function resolveShortcutMove(host: TransferListHost, side: string): Move {
  const toSource = side !== 'source';
  return getMulti(host)
    ? { from: side, to: toSource ? 'source' : (getIds(host)[0] ?? 'target') }
    : toSource
      ? 'toSource'
      : 'toTarget';
}

/** Moves focus to the neighbor panel with the panel keys; true when claimed. */
function handlePanelFocusKey(host: TransferListHost, e: KeyboardEvent, side: string): boolean {
  const k = e.key;
  const rtl = isRtl(host);
  const nextKey = host.keyboardMap?.nextPanel ?? (rtl ? 'ArrowLeft' : 'ArrowRight');
  const prevKey = host.keyboardMap?.prevPanel ?? (rtl ? 'ArrowRight' : 'ArrowLeft');
  if (
    (k !== nextKey && k !== prevKey) ||
    host.treeMode ||
    host.viewMode === 'table' ||
    e.altKey || e.ctrlKey || e.metaKey || e.shiftKey
  )
    return false;
  const panels = ['source', ...getIds(host)];
  const to = panels[panels.indexOf(side) + (k === nextKey ? 1 : -1)];
  const dest = to ? handleVisible(host, to) : [];
  if (to && dest.length) {
    e.preventDefault();
    const remembered = host.focusMemory
      ? dest.findIndex((x) => x.canon === getTransferListInternals(host).focus.get(to))
      : -1;
    focusMove(host, to, dest, Math.max(0, remembered), 0, false);
    handleFire(host, 'keyaction', 'onKeyAction', { action: 'focusPanel', key: k, side: to });
  }
  return true;
}

/** Transfers the selection with Alt or Ctrl plus a horizontal arrow. */
function handleTransferArrowKey(host: TransferListHost, e: KeyboardEvent, side: string, entry: TransferEntry): boolean {
  const k = e.key;
  if (!(e.altKey || e.ctrlKey) || (k !== 'ArrowLeft' && k !== 'ArrowRight')) return false;
  if ((k === 'ArrowRight') !== isRtl(host) === (side !== 'source')) return true;
  e.preventDefault();
  const move = resolveShortcutMove(host, side);
  if (e.shiftKey) {
    void host.moveAll(move, 'keyboard');
    return true;
  }
  const sel = handleSelectedMovable(host, side);
  handleFire(host, 'keyaction', 'onKeyAction', { action: 'transfer', key: k, side });
  void host.moveKeys(sel.length ? sel : [entry.key], move, 'keyboard', 'shortcut');
  return true;
}

/** Transfers the focused or selected items with Enter. */
function handleEnterTransferKey(host: TransferListHost, side: string, entry: TransferEntry): void {
  const sel = handleSelectedMovable(host, side);
  const keys = sel.length ? sel : [entry.key];
  handleFire(host, 'keyboardtransfer', 'onKeyboardTransfer', { keys, side });
  void host.moveKeys(keys, resolveShortcutMove(host, side), 'keyboard', 'enter');
}

/** Moves focus to the next item that starts with the typed text. */
function handleTypeAheadKey(host: TransferListHost, k: string, side: string, list: TransferEntry[], index: number): void {
  const internals = getTransferListInternals(host);
  const now = Date.now();
  internals.typed =
    now - internals.typedAt > host.typeAheadTimeout ? k : internals.typed + k;
  internals.typedAt = now;
  const q = internals.typed.toLowerCase();
  const start = internals.typed.length === 1 ? index + 1 : index;
  const text = (x: TransferEntry): string =>
    host.itemTextValue ? host.itemTextValue(x.item) : x.label;
  const at = [...list.slice(start), ...list.slice(0, start)].find((x) =>
    host.typeAheadMatcher
      ? host.typeAheadMatcher(text(x), q)
      : text(x).toLowerCase().startsWith(q),
  );
  if (at) focusMove(host, side, list, list.indexOf(at), 0, false);
}

/** Moves focus by item, page or to the ends with the navigation keys. */
function handleNavigationKey(host: TransferListHost, e: KeyboardEvent, side: string, list: TransferEntry[], index: number): boolean {
  const k = e.key;
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    focusMove(host, side, list, index, k === 'ArrowDown' ? 1 : -1, e.shiftKey);
  } else if (k === 'PageUp' || k === 'PageDown') {
    const h = host.itemHeight === 'dynamic' ? host.estimatedItemHeight : host.itemHeight;
    const page = host.navPageSize ?? Math.max(1, Math.floor(host.listHeight / h));
    focusMove(host, side, list, index, k === 'PageDown' ? page : -page, e.shiftKey);
  } else if (k === 'Home' || k === 'End') {
    const internals = getTransferListInternals(host);
    if (e.shiftKey && internals.anchor.get(side) === undefined)
      internals.anchor.set(side, list[index]!.canon);
    focusMove(host, side, list, k === 'Home' ? 0 : list.length - 1, 0, e.shiftKey);
  } else return false;
  e.preventDefault();
  return true;
}

/** Executes key for WarTransferList. */
export function handleKey(host: TransferListHost, e: KeyboardEvent, side: string, index: number): void {
  if (handleGrabKey(host, e, side, index)) return;
  const list = handleVisible(host, side);
  const entry = list[index];
  if (!entry || !host.keyboardShortcuts) return;
  const k = e.key;
  if (handlePanelFocusKey(host, e, side) || handleTransferArrowKey(host, e, side, entry))
    return;
  if (e.altKey && host.reorderShortcuts && (k === 'ArrowUp' || k === 'ArrowDown') && canReorder(host, side)) {
    e.preventDefault();
    handleReorder(host, side, [entry.key], k === 'ArrowUp' ? index - 1 : index + 2, 'keyboard');
    return;
  }
  if (handleNavigationKey(host, e, side, list, index)) return;
  if (k === ' ') {
    e.preventDefault();
    handlePick(host, side, entry, { shift: false, additive: true, toggle: true });
  } else if ((k === 'a' || k === 'A') && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    host.selectAll(side);
  } else if (k === 'Enter' && host.transferOnEnter) {
    e.preventDefault();
    handleEnterTransferKey(host, side, entry);
  } else if (host.typeAhead && k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)
    handleTypeAheadKey(host, k, side, list, index);
}

/** Handles markKbd callback for WarTransferList. */
export function handleMarkKbd(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.kbd = true;
}

/** Handles markPointer callback for WarTransferList. */
export function handleMarkPointer(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.kbd = false;
  internals.fvCanon = undefined;
}
