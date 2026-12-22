/** Pointer drag and drop of items, within a list or onto another of the same group. */
import { html, nothing } from 'lit';
import { VirtualScrollerRuntimeState } from './virtual-scroller-runtime-state.js';
import {
  getReorderHost,
  emitReorder,
} from './virtual-scroller-reorder-apply.js';
import type { Drag, ReorderHost } from './virtual-scroller-reorder-apply.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** The dragged keys in the order the drop keeps. */
function getOrderedSelection(t: ReorderHost): unknown[] {
  const keys = [...t.picked];
  if (t.orderPolicy === 'selection') return keys;
  return keys
    .map((k) => [t.getIndexForKey(k), k] as const)
    .filter(([i]) => i >= 0)
    .sort((a, b) => a[0] - b[0])
    .map(([, k]) => k);
}

/** Starts a drag of the item at `index`, or of the selection it belongs to. */
export function createDrag(
  host: WarVirtualScroller,
  index: number,
  event: PointerEvent,
  source: 'pointer' | 'keyboard',
): void {
  const t = getReorderHost(host);
  const key = t.keyOf(index);
  const selected = t.dragSelection && t.isSelected(key) && t.picked.size > 1;
  t.drag = {
    keys: selected ? getOrderedSelection(t) : [key],
    from: index,
    to: index,
    source,
    started: false,
    x: event.clientX,
    y: event.clientY,
    x0: event.clientX,
    y0: event.clientY,
    group: t.dragGroup,
    accepted: new Map(),
    target: null,
    handle: false,
  };
  window.addEventListener('keydown', t.onDragKey);
}

/** Whether another list of the same group takes these items. */
function canAccept(
  host: WarVirtualScroller,
  target: WarVirtualScroller,
  d: Drag,
): boolean {
  if (d.group !== target.dragGroup || !d.group) return false;
  const t = getReorderHost(host);
  if (!d.accepted.has(target))
    d.accepted.set(
      target,
      target.acceptDrop?.({
        keys: d.keys,
        items: d.keys.map((k) => t.itemAt(t.getIndexForKey(k))),
        source: host,
      }) ?? true,
    );
  return d.accepted.get(target)!;
}

/** The list under the pointer. */
function getListUnder(
  host: WarVirtualScroller,
  x: number,
  y: number,
): WarVirtualScroller | null {
  for (const list of [host, ...VirtualScrollerRuntimeState.lists]) {
    const r = list.getBoundingClientRect();
    if (
      x >= r.left &&
      x <= r.right &&
      y >= r.top &&
      y <= r.bottom &&
      (r.width || r.height)
    )
      return list;
  }
  const drag = getReorderHost(host).drag;
  return drag && drag.group === '' ? host : null;
}

/** Follows the pointer: starts the drag past its threshold and finds the drop place. */
export function handleDragMove(
  host: WarVirtualScroller,
  event: PointerEvent,
): void {
  const t = getReorderHost(host);
  const d = t.drag!;
  d.x = event.clientX;
  d.y = event.clientY;
  if (!d.started) {
    if (Math.hypot(d.x - d.x0, d.y - d.y0) <= t.dragThreshold) return;
    d.started = true;
    host.setAttribute('data-dragging', '');
    t.send('dragstart', { keys: d.keys });
    VirtualScrollerRuntimeState.dragging = {
      source: host,
      group: d.group,
      keys: d.keys,
    };
  }
  const target = getListUnder(host, event.clientX, event.clientY);
  d.target = target;
  if (target && target !== host)
    d.to = canAccept(host, target, d)
      ? (target as unknown as ReorderHost).dropIndex(
          event.clientY,
          event.clientX,
        )
      : -1;
  else d.to = target === host ? t.dropIndex(event.clientY, event.clientX) : -1;
  t.autoSpeed = t.autoScrollFor(event.clientY, event.clientX);
  if (t.autoSpeed && !t.autoFrame) handleAutoScroll(t);
  t.requestUpdate();
}

/** Scrolls while the pointer stays near an edge. */
function handleAutoScroll(t: ReorderHost): void {
  let last = t.now();
  const step = () => {
    if (!t.drag || !t.autoSpeed) {
      t.autoFrame = 0;
      return;
    }
    const now = t.now();
    t.autoScrollTick(now - last);
    last = now;
    t.autoFrame = 1;
    t.frame(step);
  };
  t.autoFrame = 1;
  t.frame(step);
}

/** Ends the drag and drops the items, unless it was cancelled. */
export function handleDragEnd(host: WarVirtualScroller, cancel: boolean): void {
  const t = getReorderHost(host);
  const d = t.drag!;
  t.drag = null;
  t.autoSpeed = 0;
  window.removeEventListener('pointermove', t.onPointerMove);
  window.removeEventListener('pointerup', t.onPointerUp);
  window.removeEventListener('keydown', t.onDragKey);
  host.removeAttribute('data-dragging');
  VirtualScrollerRuntimeState.dragging = null;
  t.requestUpdate();
  if (!d.started) return;
  t.suppressClick = true;
  setTimeout(() => (t.suppressClick = false), 0);
  if (cancel)
    return void t.send('reordercancel', { keys: d.keys, from: d.from });
  if (d.to < 0 || !d.target) return;
  if (d.target !== host) return handleListDrop(t, host, d, d.target);
  emitReorder(t, d.keys, d.from, d.to, 'pointer');
}

/** Hands the dragged items to another list. */
function handleListDrop(
  t: ReorderHost,
  host: WarVirtualScroller,
  d: Drag,
  target: WarVirtualScroller,
): void {
  const items = d.keys.map((k) => t.itemAt(t.getIndexForKey(k)));
  const detail = { keys: d.keys, items, index: d.to, source: host };
  if (!(target as unknown as ReorderHost).send('transfer', detail, true))
    return;
  t.send('transferred', { keys: d.keys, target });
  t.picked = new Set([...t.picked].filter((k) => !d.keys.includes(k)));
  if (d.keys.includes(t.focusKey)) t.focusKey = undefined;
}

/** The drag preview and the drop line. */
export function renderDragLayer(
  host: WarVirtualScroller,
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = getReorderHost(host);
  const d = t.drag;
  if (!d?.started) return nothing;
  return html`<div class="dragpreview" part="drag-preview" aria-hidden="true">
      ${d.keys.length > 1 ? `${d.keys.length}` : t.defaultText(d.from)}
    </div>
    ${
      d.to >= 0 && d.target === host
        ? html`<div
            class="dropline"
            part="drop-indicator"
            data-index=${d.to}
          ></div>`
        : nothing
    }`;
}
