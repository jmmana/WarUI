import type { WarTransferList } from './war-transfer-list.js';
import { dragHolder } from './transfer-drag-holder.js';
import { transferPath, type TransferEntry, type TransferKey } from './transfer-model.js';
import { transferAutoScrollSpeed } from './transfer-dnd.js';
import { type DragState } from './transfer-data-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getCanonKey } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { getSideTitle } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection } from './transfer-selection.js';
import { isEntryDraggable, getGroupName, emitAnnouncement } from './transfer-dnd-rules.js';
import { getDropHit, getDropVerdict } from './transfer-dnd-hit.js';
import { handleDrop } from './transfer-dnd-drop.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets the keys a pointer drag carries: the entry, or the whole selection. */
function getPointerKeys(host: WarTransferListHost, side: string, entry: TransferEntry): TransferKey[] {
    const sel = getSideSelection(host)[side] ?? [];
    const selected = sel.some((k) => getCanonKey(host, k) === entry.canon);
    let keys: TransferKey[] = [entry.key];
    if (host.multiDrag && selected && sel.length > 1)
      keys = getEntriesFor(host, side)
        .filter(
          (e) => sel.some((k) => getCanonKey(host, k) === e.canon) && isEntryDraggable(host, e),
        )
        .map((e) => e.key);
    return keys;
  }

/** Handles pointer down. */
export function handlePointerDown(host: WarTransferListHost, ev: PointerEvent, side: string, entry: TransferEntry): void {
    if (ev.button !== 0 && ev.button !== undefined) return;
    const type = ev.pointerType || 'mouse';
    const allowed = host.pointerTypes?.[type as 'mouse' | 'pen' | 'touch'];
    if (allowed === false) return;
    if (!isEntryDraggable(host, entry)) return;
    const path = ev.composedPath();
    const within = (sel: string): boolean =>
      path.some((n) => n instanceof HTMLElement && n.matches(sel));
    if (within('input,button,a,select,textarea')) return;
    if (host.dragHandle && !within('.handle')) return;
    const keys = getPointerKeys(host, side, entry);
    const it = host.itemType;
    const drag: DragState = {
      side,
      keys,
      label: entry.label,
      x: ev.clientX,
      y: ev.clientY,
      pointerType: type,
      active: false,
      type:
        typeof it === 'function'
          ? it(entry.item)
          : it
            ? transferPath(entry.item, it)
            : undefined,
    };
    host.drag = drag;
    const on = (name: string, fn: (e: Event) => void): void => {
      const l: EventListener = fn;
      window.addEventListener(name, l);
      host.listeners.push([name, l]);
    };
    on('pointermove', (e) => handlePointerMove(host, e as PointerEvent));
    on('pointerup', (e) => handlePointerUp(host, e as PointerEvent));
    on('pointercancel', () => handleCancelDrag(host, 'pointer-lost'));
    on('keydown', (e) => {
      if (
        (e as KeyboardEvent).key === 'Escape' &&
        host.cancelOnEscape &&
        host.drag?.active
      )
        handleCancelDrag(host, 'escape');
    });
    if (type === 'touch') {
      const delay = host.touch?.activationDelay ?? 300;
      drag.timer = setTimeout(() => applyDragActivation(host), delay);
    }
  }

/** Applies drag activation. */
export function applyDragActivation(host: WarTransferListHost): void {
    const d = host.drag;
    if (!d || d.active) return;
    d.active = true;
    d.timer = undefined;
    if (d.pointerType === 'touch' && host.touch?.haptics)
      navigator.vibrate?.(10);
    const group = getGroupName(host);
    if (group)
      dragHolder.current = {
        group,
        keys: d.keys,
        items: d.keys.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k),
        origin: host as unknown as WarTransferList,
        type: d.type,
      };
    host.announcedAt = Date.now();
    if (
      !emitTransferEvent(host, 'dragstart',
        'onDragStart',
        {
          list: d.side,
          keys: d.keys,
          pointerType: d.pointerType,
          items: d.keys.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k),
          from: d.side,
          source: d.pointerType,
        },
        [],
        true,
      )
    ) {
      closeDrag(host);
      emitTransferEvent(host, 'dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      host.requestUpdate();
      return;
    }
    emitAnnouncement(host, 'dragStart', { label: d.label, count: d.keys.length });
    host.requestUpdate();
  }

/** Handles pointer move. */
export function handlePointerMove(host: WarTransferListHost, ev: PointerEvent): void {
    const d = host.drag;
    if (!d) return;
    const dist = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
    if (!d.active) {
      if (d.pointerType === 'touch') {
        if (dist > (host.touch?.tolerance ?? 8)) closeDrag(host);
        return;
      }
      if (dist < host.dragThreshold) return;
      applyDragActivation(host);
    }
    host.ghostX = ev.clientX;
    host.ghostY = ev.clientY;
    const hit = getDropHit(host, ev);
    const prev = host.over;
    if (hit) {
      const v = getDropVerdict(host, hit.host, hit.side, hit.index);
      hit.allowed = v.allowed;
      if (v.reason) hit.reason = v.reason;
      host.over = hit;
      if (prev?.host !== hit.host && prev && getWarTransferListHost(prev.host) !== host)
        emitTransferEvent(host, 'externaldragout', 'onExternalDragOut', { keys: d.keys });
      if (!prev || prev.side !== hit.side || prev.index !== hit.index) {
        emitTransferEvent(host, 'dragover', '__none', {
          list: hit.side,
          index: hit.index,
          allowed: v.allowed,
          reason: v.reason,
        });
        const now = Date.now();
        if (now - host.announcedAt >= 500) {
          host.announcedAt = now;
          emitAnnouncement(host, 'dragOver', {
            title: getSideTitle(getWarTransferListHost(hit.host), hit.side),
            position: hit.index + 1,
            label: d.label,
          });
        }
      }
    } else host.over = undefined;
    applyAutoScroll(host, ev);
    host.requestUpdate();
  }

/** Applies auto scroll. */
export function applyAutoScroll(host: WarTransferListHost, ev: PointerEvent): void {
    if (host.autoScroll === false) return;
    const opts = typeof host.autoScroll === 'object' ? host.autoScroll : {};
    const edge = opts.edgeSize ?? 40;
    const max = opts.maxSpeed ?? 20;
    const list = ev
      .composedPath()
      .find((n) => n instanceof HTMLElement && n.classList.contains('list')) as
      HTMLElement | undefined;
    if (!list) return;
    const rect = list.getBoundingClientRect();
    const up = transferAutoScrollSpeed(ev.clientY - rect.top, edge, max);
    const down = transferAutoScrollSpeed(rect.bottom - ev.clientY, edge, max);
    const speed = up > 0 ? -up : down;
    if (speed !== 0) list.scrollTop += speed;
  }

/** Handles pointer up. */
export function handlePointerUp(host: WarTransferListHost, ev: PointerEvent): void {
    const d = host.drag;
    if (!d) return;
    if (!d.active) {
      closeDrag(host);
      return;
    }
    const hit = getDropHit(host, ev);
    applyClickSuppression(host);
    if (!hit) {
      handleCancelDrag(host, 'outside');
      return;
    }
    void handleDrop(host, hit);
  }

/** Applies click suppression. */
export function applyClickSuppression(host: WarTransferListHost): void {
    const stop = (e: Event): void => {
      if (e.composedPath().includes(host)) e.stopPropagation();
    };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(
      () => window.removeEventListener('click', stop, { capture: true }),
      0,
    );
  }

/** Closes drag. */
export function closeDrag(host: WarTransferListHost): void {
    const d = host.drag;
    if (d?.timer) clearTimeout(d.timer);
    for (const [name, fn] of host.listeners)
      window.removeEventListener(name, fn);
    host.listeners = [];
    host.drag = undefined;
    host.over = undefined;
    dragHolder.current = undefined;
    host.requestUpdate();
  }

/** Stops the drag in progress without dropping. */
export function handleCancelDrag(host: WarTransferListHost, reason:
      | 'escape'
      | 'outside'
      | 'pointer-lost'
      | 'programmatic'
      | 'rule' = 'programmatic'): void {
    const d = host.drag;
    const active = d?.active ?? false;
    closeDrag(host);
    if (d && active) {
      emitTransferEvent(host, 'dragcancel', 'onDragCancel', {
        reason,
        list: d.side,
        keys: d.keys,
      });
      emitTransferEvent(host, 'dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      emitAnnouncement(host, 'cancel');
    }
  }
