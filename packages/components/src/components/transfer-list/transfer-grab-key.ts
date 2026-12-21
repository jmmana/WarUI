import { getBuckets } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { isRtlList } from './transfer-view.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getSideTitle } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { canReorder, isEntryDraggable, emitAnnouncement } from './transfer-dnd-rules.js';
import { applyReorder } from './transfer-reorder.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles grab key. */
export function handleGrabKey(host: WarTransferListHost, e: KeyboardEvent, side: string, index: number): boolean {
    const kd = host.keyboardDrag;
    if (
      kd?.enabled === false ||
      host.dragDrop?.enabled === false ||
      host.dragDrop?.keyboardGrab === false
    )
      return false;
    const list = getVisibleEntries(host, side);
    const entry = list[index];
    if (!entry) return false;
    const grabKey = kd?.grabKey ?? 'Alt+Space';
    const pressed = `${e.altKey ? 'Alt+' : ''}${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`;
    const g = host.grab;
    if (!g) {
      if (pressed !== grabKey || !isEntryDraggable(host, entry)) return false;
      e.preventDefault();
      host.grab = {
        side,
        canon: entry.canon,
        key: entry.key,
        snapshot: getBuckets(host),
        start: index,
      };
      emitAnnouncement(host, 'dragStart', { label: entry.label, count: 1 });
      emitTransferEvent(host, 'dragstart', 'onDragStart', {
        list: side,
        keys: [entry.key],
        pointerType: 'keyboard',
        items: [entry.key],
        from: side,
        source: 'keyboard',
      });
      host.requestUpdate();
      return true;
    }
    const rtl = isRtlList(host);
    const done = (): void => {
      host.grab = undefined;
      host.requestUpdate();
    };
    const focus = (s: string, canon: unknown): void => {
      host.pendingFocus = { side: s, canon };
      host.focusInternal.set(s, canon);
    };
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const keys = [g.key];
      const cur = getVisibleEntries(host, g.side);
      const at = cur.findIndex((x) => x.canon === g.canon);
      const target = Math.max(0, Math.min(cur.length - 1, at + delta));
      if (canReorder(host, g.side) && target !== at) {
        applyReorder(host, g.side,
          keys,
          delta > 0 ? target + 1 : target,
          'keyboard',
        );
        emitAnnouncement(host, 'dragOver', {
          title: getSideTitle(host, g.side),
          position: target + 1,
          label: entry.label,
        });
      }
      focus(g.side, g.canon);
      return true;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const forward = (e.key === 'ArrowRight') !== rtl;
      const to = forward
        ? g.side === 'source'
          ? (host.ids[0] ?? 'target')
          : undefined
        : g.side === 'source'
          ? undefined
          : 'source';
      if (to === undefined) return true;
      const from = g.side;
      void applyMoveKeys(host, [g.key],
        { from, to },
        'keyboard',
        'keyboardDrag',
      ).then((r) => {
        if (r.cancelled || !r.movedKeys.length) return;
        host.grab = { ...g, side: to };
        emitAnnouncement(host, 'dragOver', {
          title: getSideTitle(host, to),
          position: getEntriesFor(host, to).length,
          label: entry.label,
        });
        focus(to, g.canon);
        host.requestUpdate();
      });
      return true;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      emitAnnouncement(host, 'drop', {
        label: entry.label,
        title: getSideTitle(host, g.side),
        position:
          getVisibleEntries(host, g.side).findIndex((x) => x.canon === g.canon) + 1,
      });
      emitTransferEvent(host, 'dragend', 'onDragEnd', {
        list: g.side,
        keys: [g.key],
        items: [g.key],
        from: g.side,
        to: g.side,
        outcome: 'dropped',
        cancelled: false,
        source: 'keyboard',
      });
      done();
      return true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (host.value === undefined && !host.controlled)
        host.uncontrolled = g.snapshot;
      emitAnnouncement(host, 'cancel');
      emitTransferEvent(host, 'dragcancel', 'onDragCancel', {
        reason: 'escape',
        list: g.side,
        keys: [g.key],
      });
      focus(g.side, g.canon);
      done();
      return true;
    }
    return false;
  }
