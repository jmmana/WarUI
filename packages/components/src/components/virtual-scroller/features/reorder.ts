/** Reorder: keyboard and pointer reorder, the move buttons and drag and drop (`reorderable`). */
import { html, nothing } from 'lit';
import {
  getReorderHost,
  emitReorder,
} from '../virtual-scroller-reorder-apply.js';
import type { ReorderHost } from '../virtual-scroller-reorder-apply.js';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';
import type { WarVirtualScrollerTemplateResult } from '../virtual-scroller-api-types.js';

export {
  createDrag,
  handleDragMove,
  handleDragEnd,
  renderDragLayer,
} from '../virtual-scroller-drag-drop.js';

/** Moves one item up or down; keys and buttons share this path. */
function handleItemMove(
  t: ReorderHost,
  here: number,
  delta: 1 | -1,
  source: string,
): void {
  const total = t.totalItems;
  const to = Math.max(0, Math.min(total - 1, here + delta));
  if (to === here) return;
  emitReorder(t, [t.keyOf(here)], here, to + (to > here ? 1 : 0), source);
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
  const t = getReorderHost(host);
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
      @click=${() => handleItemMove(t, i, -1, 'button')}
    >
      ▲</button
    ><button
      type="button"
      class="move"
      data-move="down"
      ?disabled=${i === t.totalItems - 1}
      aria-label=${label('down')}
      @click=${() => handleItemMove(t, i, 1, 'button')}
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
  const t = getReorderHost(host);
  if (!t.reorderable) return false;
  const up = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
  const down = event.key === 'ArrowDown' || event.key === 'ArrowRight';
  if (
    ((t.grabKey === 'ctrl-arrow' && event.ctrlKey) ||
      (t.grabKey === 'alt-arrow' && event.altKey)) &&
    (up || down)
  ) {
    event.preventDefault();
    handleItemMove(t, here, up ? -1 : 1, 'keyboard');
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
    emitReorder(t, [g.key], g.from, g.to + (g.to > g.from ? 1 : 0), 'keyboard');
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
