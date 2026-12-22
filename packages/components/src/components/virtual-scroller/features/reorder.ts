/** Reorder: keyboard and pointer reorder, the move buttons and drag and drop (`reorderable`). */
import { html, nothing } from 'lit';
import { VirtualScrollerRuntimeState } from '../virtual-scroller-runtime-state.js';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';

type Drag = NonNullable<WarVirtualScroller['drag']>;

/** The internals of the list that reordering reads and writes. */
interface ReorderHost {
  reorderable: boolean;
  reorderButtons: boolean;
  grabKey: string;
  grabbed: { key: unknown; from: number; to: number } | null;
  drag: Drag | null;
  dragSelection: boolean;
  dragThreshold: number;
  dragGroup: string;
  orderPolicy: string;
  picked: Set<unknown>;
  focusKey: unknown;
  autoSpeed: number;
  autoFrame: number;
  suppressClick: boolean;
  readonly totalItems: number;
  readonly onDragKey: (event: KeyboardEvent) => void;
  readonly onPointerMove: (event: PointerEvent) => void;
  readonly onPointerUp: (event: PointerEvent) => void;
  keyOf(index: number): unknown;
  getIndexForKey(key: unknown): number;
  isSelected(key: unknown): boolean;
  itemAt(index: number): unknown;
  defaultText(index: number): string;
  setFocus(index: number): void;
  say(key: string, fallback: string, values: Record<string, number>): void;
  t(key: string, values?: Record<string, string | number>): string;
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  dropIndex(clientY: number, clientX?: number): number;
  autoScrollFor(clientY: number, clientX: number): number;
  autoScrollTick(ms: number): void;
  now(): number;
  frame(step: () => void): void;
  requestUpdate(): void;
}

const asReorder = (host: WarVirtualScroller): ReorderHost =>
  host as unknown as ReorderHost;

/** Sends the reorder events that move `keys` to before the index `to`. */
function finishReorder(
  t: ReorderHost,
  keys: unknown[],
  from: number,
  to: number,
  source: string,
): void {
  const indices = keys.map((k) => t.getIndexForKey(k)).filter((i) => i >= 0);
  const below = indices.filter((i) => i < to).length;
  const target = Math.max(0, to - below);
  if (
    indices.length === 1 &&
    (target === from || target === indices[0]) &&
    to === from
  )
    return;
  const detail = { keys, indices, from, to: target, source };
  if (!t.send('beforereorder', detail, true)) return;
  t.send('reorder', detail);
  t.focusKey = keys.includes(t.keyOf(from)) ? t.keyOf(from) : t.focusKey;
}

/** Moves one item up or down; keys and buttons share this path. */
function moveItem(
  t: ReorderHost,
  here: number,
  delta: 1 | -1,
  source: string,
): void {
  const total = t.totalItems;
  const to = Math.max(0, Math.min(total - 1, here + delta));
  if (to === here) return;
  finishReorder(t, [t.keyOf(here)], here, to + (to > here ? 1 : 0), source);
  t.say('moved', 'Moved to position {position} of {count}', {
    position: to + 1,
    count: total,
  });
  t.setFocus(to);
}

/** The up and down buttons of one item. */
export function renderMoveButtons(
  host: WarVirtualScroller,
  i: number,
): WarVirtualScrollerTemplateResult | typeof nothing {
  const t = asReorder(host);
  if (!t.reorderable || !t.reorderButtons) return nothing;
  const label = (dir: string): string =>
    t.t(dir === 'up' ? 'moveUp' : 'moveDown', {
      position: i + 1,
      count: t.totalItems,
    });
  return html`<span class="moves" part="move-buttons"
    ><button
      type="button"
      class="move"
      data-move="up"
      ?disabled=${i === 0}
      aria-label=${label('up')}
      @click=${() => moveItem(t, i, -1, 'button')}
    >
      ▲</button
    ><button
      type="button"
      class="move"
      data-move="down"
      ?disabled=${i === t.totalItems - 1}
      aria-label=${label('down')}
      @click=${() => moveItem(t, i, 1, 'button')}
    >
      ▼
    </button></span
  >`;
}

/** Keys that move or grab the item at `here`; true when the key was taken. */
export function handleReorderKey(
  host: WarVirtualScroller,
  event: KeyboardEvent,
  here: number,
): boolean {
  const t = asReorder(host);
  if (!t.reorderable) return false;
  const up = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
  const down = event.key === 'ArrowDown' || event.key === 'ArrowRight';
  if (
    ((t.grabKey === 'ctrl-arrow' && event.ctrlKey) ||
      (t.grabKey === 'alt-arrow' && event.altKey)) &&
    (up || down)
  ) {
    event.preventDefault();
    moveItem(t, here, up ? -1 : 1, 'keyboard');
    return true;
  }
  if (t.grabKey === 'space' && event.key === ' ' && !t.grabbed) {
    event.preventDefault();
    t.grabbed = { key: t.keyOf(here), from: here, to: here };
    t.say('grabbed', 'Grabbed item {position} of {count}', {
      position: here + 1,
      count: t.totalItems,
    });
    return true;
  }
  return handleGrabbedKey(t, event, up, down);
}

/** Keys while an item is grabbed. */
function handleGrabbedKey(
  t: ReorderHost,
  event: KeyboardEvent,
  up: boolean,
  down: boolean,
): boolean {
  const total = t.totalItems;
  const g = t.grabbed;
  if (!g) return false;
  event.preventDefault();
  if (up || down) {
    g.to = Math.max(0, Math.min(total - 1, g.to + (up ? -1 : 1)));
    t.say('moved', 'Moved to position {position} of {count}', {
      position: g.to + 1,
      count: total,
    });
  } else if (event.key === ' ' || event.key === 'Enter') {
    t.grabbed = null;
    finishReorder(
      t,
      [g.key],
      g.from,
      g.to + (g.to > g.from ? 1 : 0),
      'keyboard',
    );
    t.say('dropped', 'Dropped at position {position} of {count}', {
      position: g.to + 1,
      count: total,
    });
  } else if (event.key === 'Escape') {
    t.grabbed = null;
    t.send('reordercancel', { keys: [g.key], from: g.from });
    t.say('cancelled', 'Cancelled. Back to position {position} of {count}', {
      position: g.from + 1,
      count: total,
    });
  }
  return true;
}

/** The dragged keys in the order the drop keeps. */
function orderSelection(t: ReorderHost): unknown[] {
  const keys = [...t.picked];
  if (t.orderPolicy === 'selection') return keys;
  return keys
    .map((k) => [t.getIndexForKey(k), k] as const)
    .filter(([i]) => i >= 0)
    .sort((a, b) => a[0] - b[0])
    .map(([, k]) => k);
}

/** Starts a drag of the item at `index`, or of the selection it belongs to. */
export function beginDrag(
  host: WarVirtualScroller,
  index: number,
  event: PointerEvent,
  source: 'pointer' | 'keyboard',
): void {
  const t = asReorder(host);
  const key = t.keyOf(index);
  const selected = t.dragSelection && t.isSelected(key) && t.picked.size > 1;
  t.drag = {
    keys: selected ? orderSelection(t) : [key],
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
  const t = asReorder(host);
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
function findListUnder(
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
  const drag = asReorder(host).drag;
  return drag && drag.group === '' ? host : null;
}

/** Follows the pointer: starts the drag past its threshold and finds the drop place. */
export function moveDrag(host: WarVirtualScroller, event: PointerEvent): void {
  const t = asReorder(host);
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
  const target = findListUnder(host, event.clientX, event.clientY);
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
  if (t.autoSpeed && !t.autoFrame) runAutoScroll(t);
  t.requestUpdate();
}

/** Scrolls while the pointer stays near an edge. */
function runAutoScroll(t: ReorderHost): void {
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
export function endDrag(host: WarVirtualScroller, cancel: boolean): void {
  const t = asReorder(host);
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
  if (d.target !== host) return dropOnList(t, host, d, d.target);
  finishReorder(t, d.keys, d.from, d.to, 'pointer');
}

/** Hands the dragged items to another list. */
function dropOnList(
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
  const t = asReorder(host);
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
