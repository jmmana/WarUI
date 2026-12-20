import { transferAutoScrollSpeed } from './transfer-dnd.js';
import { handleSay } from './transfer-list-announcements.js';
import type { DragOver, DragState, SharedDrag } from './transfer-list-data-types.js';
import { handleEndDrag, handlePointerUp, handleVerdict } from './transfer-list-drag-drop.js';
import { handleFire } from './transfer-list-events.js';
import { getTransferListHost } from './transfer-list-host.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleC, handleEntriesFor, handleGroupName, handleInBucket } from './transfer-list-model.js';
import { isPinned } from './transfer-list-reorder.js';
import { handleSel } from './transfer-list-selection.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import { transferPath } from './transfer-model.js';
import type { TransferEntry, TransferKey } from './transfer-model.js';
import type { WarTransferList } from './war-transfer-list.js';

/** Shared cross-instance drag state (single module-level instance). */
export const sharedDragState: { current: SharedDrag | undefined } = { current: undefined };

/** Executes pointerMove for WarTransferList. */
export function handlePointerMove(host: TransferListHost, ev: PointerEvent): void {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (!d) return;
  const dist = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
  if (!d.active) {
    if (d.pointerType === 'touch') {
      if (dist > (host.touch?.tolerance ?? 8)) handleEndDrag(host);
      return;
    }
    if (dist < host.dragThreshold) return;
    handleActivate(host);
  }
  internals.ghostX = ev.clientX;
  internals.ghostY = ev.clientY;
  const hit = handleHit(host, ev);
  const prev = internals.over;
  if (hit) {
    const v = handleVerdict(host, hit.host, hit.side, hit.index);
    hit.allowed = v.allowed;
    if (v.reason) hit.reason = v.reason;
    internals.over = hit;
    if (prev?.host !== hit.host && prev && prev.host !== host)
      handleFire(host, 'externaldragout', 'onExternalDragOut', { keys: d.keys });
    if (!prev || prev.side !== hit.side || prev.index !== hit.index) {
      handleFire(host, 'dragover', '__none', {
        list: hit.side,
        index: hit.index,
        allowed: v.allowed,
        reason: v.reason,
      });
      const now = Date.now();
      if (now - internals.announcedAt >= 500) {
        internals.announcedAt = now;
        handleSay(host, 'dragOver', {
          title: handleTitleOf(getTransferListHost(hit.host), hit.side),
          position: hit.index + 1,
          label: d.label,
        });
      }
    }
  } else internals.over = undefined;
  handleDoAutoScroll(host, ev);
  host.requestUpdate();
}

/** Executes doAutoScroll for WarTransferList. */
export function handleDoAutoScroll(host: TransferListHost, ev: PointerEvent): void {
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

/** Resolves the keys a pointer drag moves: the whole selection or the row. */
function resolveDragKeys(host: TransferListHost, side: string, entry: TransferEntry): TransferKey[] {
  const sel = handleSel(host)[side] ?? [];
  const selected = sel.some((k) => handleC(host, k) === entry.canon);
  if (!(host.multiDrag && selected && sel.length > 1)) return [entry.key];
  return handleEntriesFor(host, side)
    .filter((e) => sel.some((k) => handleC(host, k) === e.canon) && handleDraggable(host, e))
    .map((e) => e.key);
}

/** Resolves the drag type of an entry from the itemType option. */
function resolveDragType(host: TransferListHost, entry: TransferEntry): unknown {
  const it = host.itemType;
  return typeof it === 'function' ? it(entry.item) : it ? transferPath(entry.item, it) : undefined;
}

/** Registers the window listeners that follow an active pointer drag. */
function bindDragListeners(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const on = (name: string, fn: (e: Event) => void): void => {
    const l: EventListener = fn;
    window.addEventListener(name, l);
    internals.listeners.push([name, l]);
  };
  on('pointermove', (e) => handlePointerMove(host, e as PointerEvent));
  on('pointerup', (e) => handlePointerUp(host, e as PointerEvent));
  on('pointercancel', () => host.cancelDrag('pointer-lost'));
  on('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Escape' && host.cancelOnEscape && internals.drag?.active) host.cancelDrag('escape');
  });
}

/** Checks whether a pointer press may start a drag. */
function canStartDrag(host: TransferListHost, ev: PointerEvent, entry: TransferEntry): boolean {
  if (ev.button !== 0 && ev.button !== undefined) return false;
  if (host.pointerTypes?.[(ev.pointerType || 'mouse') as 'mouse' | 'pen' | 'touch'] === false) return false;
  if (!handleDraggable(host, entry)) return false;
  const path = ev.composedPath();
  const within = (sel: string): boolean => path.some((n) => n instanceof HTMLElement && n.matches(sel));
  return !within('input,button,a,select,textarea') && !(host.dragHandle && !within('.handle'));
}

/** Executes pointerDown for WarTransferList. */
export function handlePointerDown(host: TransferListHost, ev: PointerEvent, side: string, entry: TransferEntry): void {
  if (!canStartDrag(host, ev, entry)) return;
  const type = ev.pointerType || 'mouse';
  const drag: DragState = {
    side,
    keys: resolveDragKeys(host, side, entry),
    label: entry.label,
    x: ev.clientX,
    y: ev.clientY,
    pointerType: type,
    active: false,
    type: resolveDragType(host, entry),
  };
  getTransferListInternals(host).drag = drag;
  bindDragListeners(host);
  if (type === 'touch') drag.timer = setTimeout(() => handleActivate(host), host.touch?.activationDelay ?? 300);
}

/** Executes activate for WarTransferList. */
export function handleActivate(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (!d || d.active) return;
  d.active = true;
  d.timer = undefined;
  if (d.pointerType === 'touch' && host.touch?.haptics)
    navigator.vibrate?.(10);
  const group = handleGroupName(host);
  if (group)
    sharedDragState.current = {
      group,
      keys: d.keys,
      items: d.keys.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k),
      origin: host,
      type: d.type,
    };
  internals.announcedAt = Date.now();
  if (
    !handleFire(host, 
      'dragstart',
      'onDragStart',
      {
        list: d.side,
        keys: d.keys,
        pointerType: d.pointerType,
        items: d.keys.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k),
        from: d.side,
        source: d.pointerType,
      },
      [],
      true,
    )
  ) {
    handleEndDrag(host);
    handleFire(host, 'dragend', 'onDragEnd', {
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
  handleSay(host, 'dragStart', { label: d.label, count: d.keys.length });
  host.requestUpdate();
}

/** Executes hit for WarTransferList. */
export function handleHit(self: TransferListHost, ev: PointerEvent): DragOver | undefined {
  let host: WarTransferList | undefined;
  let row: HTMLElement | undefined;
  let pane: HTMLElement | undefined;
  let list: HTMLElement | undefined;
  for (const n of ev.composedPath()) {
    if (!(n instanceof HTMLElement)) continue;
    if (!row && n.classList.contains('item')) row = n;
    if (!list && n.classList.contains('list')) list = n;
    if (!pane && n.classList.contains('pane')) pane = n;
    if (n instanceof (self.constructor as unknown as typeof WarTransferList)) {
      host = n;
      break;
    }
  }
  if (!host || !pane?.dataset['side']) return undefined;
  const side = pane.dataset['side'];
  const count = handleVisible(getTransferListHost(host), side).length;
  if (row) {
    const idx = Number(row.dataset['index']);
    const rect = row.getBoundingClientRect();
    const before = ev.clientY < rect.top + rect.height / 2;
    const at = before ? idx : idx + 1;
    return {
      host,
      side,
      index: host.dropPosition === 'end' ? count : at,
      row: idx,
      before,
      allowed: true,
    };
  }
  return {
    host,
    side,
    index: count,
    row: count - 1,
    before: false,
    allowed: true,
  };
}

/** Executes dndOn for WarTransferList. */
export function handleDndOn(host: TransferListHost): boolean {
  return host.dragDrop?.enabled !== false && host.dragDrop?.pointer !== false;
}

/** Executes draggable for WarTransferList. */
export function handleDraggable(host: TransferListHost, e: TransferEntry): boolean {
  if (e.disabled || e.locked || isPinned(host, e) || host.disabled)
    return false;
  if (host.transferMode === 'copy' && handleInBucket(host, e.canon)) return false;
  return host.isItemDraggable ? host.isItemDraggable(e.item) : true;
}
