import { handleGrabKey } from './transfer-grab-key.js';
import { applyReorder } from './transfer-reorder.js';
import { canReorder } from './transfer-dnd-rules.js';
import { type TransferEntry } from './transfer-model.js';
import { type Move } from './transfer-data-types.js';
import { isRtlList } from './transfer-view.js';
import { getVisibleEntries } from './transfer-visible.js';
import { emitTransferEvent } from './transfer-events.js';
import { applySelectAll, applyPick } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getSelectedMovable } from './transfer-commit.js';
import { applyMoveAll } from './transfer-move-actions.js';
import { applyFocusMove } from './transfer-focus.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles item key. */
export function handleItemKey(host: WarTransferListHost, e: KeyboardEvent, side: string, index: number): void {
    if (handleGrabKey(host, e, side, index)) return;
    const list = getVisibleEntries(host, side);
    const entry = list[index];
    if (!entry || !host.keyboardShortcuts) return;
    const k = e.key;
    const rtlNow = isRtlList(host);
    const nextKey =
      host.keyboardMap?.nextPanel ?? (rtlNow ? 'ArrowLeft' : 'ArrowRight');
    const prevKey =
      host.keyboardMap?.prevPanel ?? (rtlNow ? 'ArrowRight' : 'ArrowLeft');
    if (
      (k === nextKey || k === prevKey) &&
      !host.treeMode &&
      host.viewMode !== 'table' &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      const panels = ['source', ...host.ids];
      const to = panels[panels.indexOf(side) + (k === nextKey ? 1 : -1)];
      const dest = to ? getVisibleEntries(host, to) : [];
      if (to && dest.length) {
        e.preventDefault();
        const remembered = host.focusMemory
          ? dest.findIndex((x) => x.canon === host.focusInternal.get(to))
          : -1;
        applyFocusMove(host, to, dest, Math.max(0, remembered), 0, false);
        emitTransferEvent(host, 'keyaction', 'onKeyAction', {
          action: 'focusPanel',
          key: k,
          side: to,
        });
      }
      return;
    }
    if ((e.altKey || e.ctrlKey) && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      const rtl = isRtlList(host);
      const toSource = side !== 'source';
      const wants = (k === 'ArrowRight') !== rtl;
      if (wants !== toSource) {
        e.preventDefault();
        const move: Move = host.multi
          ? { from: side, to: toSource ? 'source' : (host.ids[0] ?? 'target') }
          : toSource
            ? 'toSource'
            : 'toTarget';
        if (e.shiftKey) void applyMoveAll(host, move, 'keyboard');
        else {
          const sel = getSelectedMovable(host, side);
          emitTransferEvent(host, 'keyaction', 'onKeyAction', {
            action: 'transfer',
            key: k,
            side,
          });
          void applyMoveKeys(host, sel.length ? sel : [entry.key],
            move,
            'keyboard',
            'shortcut',
          );
        }
      }
      return;
    }
    if (
      e.altKey &&
      host.reorderShortcuts &&
      (k === 'ArrowUp' || k === 'ArrowDown') &&
      canReorder(host, side)
    ) {
      e.preventDefault();
      const up = k === 'ArrowUp';
      applyReorder(host, side, [entry.key], up ? index - 1 : index + 2, 'keyboard');
      return;
    }
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      applyFocusMove(host, side,
        list,
        index,
        k === 'ArrowDown' ? 1 : -1,
        e.shiftKey,
      );
    } else if (k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      const h =
        host.itemHeight === 'dynamic'
          ? host.estimatedItemHeight
          : host.itemHeight;
      const page =
        host.navPageSize ?? Math.max(1, Math.floor(host.listHeight / h));
      applyFocusMove(host, side,
        list,
        index,
        k === 'PageDown' ? page : -page,
        e.shiftKey,
      );
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault();
      if (e.shiftKey && host.anchor.get(side) === undefined)
        host.anchor.set(side, entry.canon);
      applyFocusMove(host, side,
        list,
        k === 'Home' ? 0 : list.length - 1,
        0,
        e.shiftKey,
      );
    } else if (k === ' ') {
      e.preventDefault();
      applyPick(host, side, entry, { shift: false, additive: true, toggle: true });
    } else if ((k === 'a' || k === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      applySelectAll(host, side);
    } else if (k === 'Enter' && host.transferOnEnter) {
      e.preventDefault();
      const toSource = side !== 'source';
      const move: Move = host.multi
        ? { from: side, to: toSource ? 'source' : (host.ids[0] ?? 'target') }
        : toSource
          ? 'toSource'
          : 'toTarget';
      const sel = getSelectedMovable(host, side);
      const keys = sel.length ? sel : [entry.key];
      emitTransferEvent(host, 'keyboardtransfer', 'onKeyboardTransfer', { keys, side });
      void applyMoveKeys(host, keys, move, 'keyboard', 'enter');
    } else if (
      host.typeAhead &&
      k.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const now = Date.now();
      host.typed =
        now - host.typedAt > host.typeAheadTimeout ? k : host.typed + k;
      host.typedAt = now;
      const q = host.typed.toLowerCase();
      const start = host.typed.length === 1 ? index + 1 : index;
      const text = (x: TransferEntry): string =>
        host.itemTextValue ? host.itemTextValue(x.item) : x.label;
      const at = [...list.slice(start), ...list.slice(0, start)].find((x) =>
        host.typeAheadMatcher
          ? host.typeAheadMatcher(text(x), q)
          : text(x).toLowerCase().startsWith(q),
      );
      if (at) applyFocusMove(host, side, list, list.indexOf(at), 0, false);
    }
  }
