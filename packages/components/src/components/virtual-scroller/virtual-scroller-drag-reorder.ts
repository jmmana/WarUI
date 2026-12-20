import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleOrderedSelection } from './virtual-scroller-selection.js';
import { handleDefaultText } from './virtual-scroller-masonry.js';
import { getVertical, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleSay } from './virtual-scroller-announcements.js';
import { setFocus } from './virtual-scroller-focus-state.js';

/** Executes beginDrag for WarVirtualScroller. */
export function handleBeginDrag(host: VirtualScrollerHost, index: number, event: PointerEvent, source: 'pointer' | 'keyboard',): void {
  const key = handleKeyOf(host, index);
  const selected =
    host.dragSelection && host.isSelected(key) && host.picked.size > 1;
  const keys = selected ? handleOrderedSelection(host) : [key];
  host.drag = {
    keys,
    from: index,
    to: index,
    source,
    started: false,
    x: event.clientX,
    y: event.clientY,
    x0: event.clientX,
    y0: event.clientY,
    group: host.dragGroup,
    accepted: new Map(),
    target: null,
    handle: false,
  };
  window.addEventListener('keydown', host.onDragKey);
}

/** Handles onDragKey callback for WarVirtualScroller. */
export function handleDragKey(host: VirtualScrollerHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && host.drag?.source === 'pointer')
    host.endDrag(true);
}

/** Executes renderDragLayer for WarVirtualScroller. */
export function renderDragLayer(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  const d = host.drag;
  if (!d?.started) return nothing;
  return html`<div class="dragpreview" part="drag-preview" aria-hidden="true">
      ${d.keys.length > 1 ? `${d.keys.length}` : handleDefaultText(host, d.from)}
    </div>
    ${
      d.to >= 0 && d.target === (host as unknown as WarVirtualScroller)
        ? html`<div
            class="dropline"
            part="drop-indicator"
            data-index=${d.to}
          ></div>`
        : nothing
    }`;
}

/** Executes dropIndex for WarVirtualScroller. */
export function handleDropIndex(host: VirtualScrollerHost, clientY: number, clientX = 0): number {
  const el = getViewportEl(host);
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const along = getVertical(host) ? clientY - rect.top : clientX - rect.left;
  const at = host.findIndexAtOffset(host.scrollOffset + along);
  return Math.max(0, Math.min(host.totalItems, at));
}

/** Executes accepts for WarVirtualScroller. */
export function handleAccepts(host: VirtualScrollerHost, target: WarVirtualScroller, d: NonNullable<WarVirtualScroller['drag']>,): boolean {
  if (d.group !== target.dragGroup || !d.group) return false;
  if (!d.accepted.has(target))
    d.accepted.set(
      target,
      target.acceptDrop?.({
        keys: d.keys,
        items: d.keys.map((k) => host.itemAt(host.getIndexForKey(k))),
        source: host,
      }) ?? true,
    );
  return d.accepted.get(target)!;
}

/** Executes finishReorder for WarVirtualScroller. */
export function handleFinishReorder(host: VirtualScrollerHost, keys: unknown[], from: number, to: number, source: string,): void {
  const indices = keys
    .map((k) => host.getIndexForKey(k))
    .filter((i) => i >= 0);
  const below = indices.filter((i) => i < to).length;
  const target = Math.max(0, to - below);
  if (
    indices.length === 1 &&
    (target === from || target === indices[0]) &&
    to === from
  )
    return;
  const detail = { keys, indices, from, to: target, source };
  if (!host.send('beforereorder', detail, true)) return;
  host.send('reorder', detail);
  if (keys.length > 1 || host.picked.has(keys[0])) {
    /* the moved items stay selected */
  }
  host.focusKey = keys.includes(handleKeyOf(host, from))
    ? handleKeyOf(host, from)
    : host.focusKey;
}

/** Executes moveItem for WarVirtualScroller. */
export function handleMoveItem(host: VirtualScrollerHost, here: number, delta: 1 | -1, source: string): void {
  const total = host.totalItems;
  const to = Math.max(0, Math.min(total - 1, here + delta));
  if (to === here) return;
  handleFinishReorder(host, [handleKeyOf(host, here)], here, to + (to > here ? 1 : 0), source);
  handleSay(host, 'moved', 'Moved to position {position} of {count}', {
    position: to + 1,
    count: total,
  });
  setFocus(host, to);
}

/** Executes renderMoveButtons for WarVirtualScroller. */
export function renderMoveButtons(host: VirtualScrollerHost, i: number,): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.reorderable || !host.reorderButtons) return nothing;
  const label = (dir: string): string =>
    host.t(dir === 'up' ? 'moveUp' : 'moveDown', {
      position: i + 1,
      count: host.totalItems,
    });
  return html`<span class="moves" part="move-buttons"
    ><button
      type="button"
      class="move"
      data-move="up"
      ?disabled=${i === 0}
      aria-label=${label('up')}
      @click=${() => handleMoveItem(host, i, -1, 'button')}
    >
      ▲</button
    ><button
      type="button"
      class="move"
      data-move="down"
      ?disabled=${i === host.totalItems - 1}
      aria-label=${label('down')}
      @click=${() => handleMoveItem(host, i, 1, 'button')}
    >
      ▼
    </button></span
  >`;
}

/** Executes keyboardReorder for WarVirtualScroller. */
export function handleKeyboardReorder(host: VirtualScrollerHost, event: KeyboardEvent, here: number): boolean {
  if (!host.reorderable) return false;
  const total = host.totalItems;
  const up = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
  const down = event.key === 'ArrowDown' || event.key === 'ArrowRight';
  if (
    ((host.grabKey === 'ctrl-arrow' && event.ctrlKey) ||
      (host.grabKey === 'alt-arrow' && event.altKey)) &&
    (up || down)
  ) {
    event.preventDefault();
    handleMoveItem(host, here, up ? -1 : 1, 'keyboard');
    return true;
  }
  if (host.grabKey === 'space' && event.key === ' ' && !host.grabbed) {
    event.preventDefault();
    host.grabbed = { key: handleKeyOf(host, here), from: here, to: here };
    handleSay(host, 'grabbed', 'Grabbed item {position} of {count}', {
      position: here + 1,
      count: total,
    });
    return true;
  }
  const g = host.grabbed;
  if (!g) return false;
  event.preventDefault();
  if (up || down) {
    g.to = Math.max(0, Math.min(total - 1, g.to + (up ? -1 : 1)));
    handleSay(host, 'moved', 'Moved to position {position} of {count}', {
      position: g.to + 1,
      count: total,
    });
  } else if (event.key === ' ' || event.key === 'Enter') {
    host.grabbed = null;
    handleFinishReorder(host, [g.key], g.from, g.to + (g.to > g.from ? 1 : 0), 'keyboard');
    handleSay(host, 'dropped', 'Dropped at position {position} of {count}', {
      position: g.to + 1,
      count: total,
    });
  } else if (event.key === 'Escape') {
    host.grabbed = null;
    host.send('reordercancel', { keys: [g.key], from: g.from });
    handleSay(host, 'cancelled', 'Cancelled. Back to position {position} of {count}', { position: g.from + 1, count: total });
  }
  return true;
}
