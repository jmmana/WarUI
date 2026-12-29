import type {
  ChangeReason,
  DashboardItem,
  Drag,
} from './dashboard-layout-types.js';
import {
  moveLayoutItem,
  nearestPosition,
  resizeLayoutItem,
} from '@warlockcode/warui-core/dashboard/collision-modes';
import { constrainSize } from '@warlockcode/warui-core/dashboard/layout-normalize';
import type { WarDashboardLayoutHost } from './dashboard-layout-host.js';

/** The element with the members a move or resize session reads. */
export type DragHost = Omit<
  WarDashboardLayoutHost,
  'send' | 'speak' | 'text'
> & {
  locked: boolean;
  /** Set by the editing rules: a drop on a static panel goes around it. */
  nearestFree?: boolean;
  send: (name: string, detail: unknown) => boolean;
  speak: (message: string) => void;
  text: (key: string, values: Record<string, string | number>) => string;
  requestUpdate: () => void;
};

const STATE = { move: 'data-dragging', resize: 'data-resizing' } as const;

/** Picks up a panel to move or resize it; says why when it is locked. */
export function createDrag(
  host: DragHost,
  item: DashboardItem,
  mode: Drag['mode'],
  keyboard: boolean,
  x = 0,
  y = 0,
): boolean {
  if (!(mode === 'move' ? host.canDrag(item) : canStretch(host, item))) {
    if (host.editable && !host.view.stacked)
      host.speak(host.text('dashLocked', { title: item.title ?? item.id }));
    return false;
  }
  host.drag = {
    id: item.id,
    mode,
    keyboard,
    origin: { ...item },
    startX: x,
    startY: y,
    preview: host.view.items.map((p) => ({ ...p })),
    invalid: false,
    target: { x: item.x, y: item.y, w: item.w, h: item.h },
  };
  // Set here so a listener of the start event already finds it.
  host.tileFor(item.id)?.toggleAttribute(STATE[mode], true);
  host.send(mode === 'move' ? 'drag-start' : 'resize-start', {
    id: item.id,
    keyboard,
  });
  host.requestUpdate();
  return true;
}

/** The layout with the dragged panel at the cell, or around the static panel that is there. */
function getMoveResult(
  host: DragHost,
  drag: NonNullable<DragHost['drag']>,
  x: number,
  y: number,
): ReturnType<typeof moveLayoutItem> {
  const { items, columns } = host.view;
  const cfg = host.config(columns);
  const { w, h } = drag.origin;
  const at = Math.min(Math.max(x, 0), columns - w);
  const rect = { x: at, y: Math.max(0, y), w, h };
  const result = moveLayoutItem(items, cfg, drag.id, rect.x, rect.y);
  if (!result.rejected || !host.nearestFree) return result;
  const free = nearestPosition(items, drag.id, rect, cfg);
  return free ? moveLayoutItem(items, cfg, drag.id, free.x, free.y) : result;
}

/** `canResize`, and no handle at all reads as `resizable: false`, keys too. */
export function canStretch(host: DragHost, item: DashboardItem): boolean {
  const handles = item.resizeHandles ?? host.resizeHandles;
  return handles?.length !== 0 && host.canResize(item);
}

/** Where a resized side ends up: `at` other than `from` means that start side moves. */
function getResizeSpan(
  at: number,
  from: number,
  size: number,
  fit: number,
  limit: number,
): [number, number] {
  if (at === from) return [from, Math.min(fit, limit - from)];
  const start = Math.max(0, from + size - fit);
  return [start, from + size - start];
}

/** The layout with the panel resized; a start side that moves keeps the other where it is. */
function getResizeResult(
  host: DragHost,
  drag: NonNullable<DragHost['drag']>,
  limits: DashboardItem,
  asked: { x: number; y: number; w: number; h: number },
): ReturnType<typeof resizeLayoutItem> {
  const { items, columns } = host.view;
  const fit = constrainSize(limits, asked.w, asked.h, columns);
  const from = drag.origin;
  const [x, w] = getResizeSpan(asked.x, from.x, from.w, fit.w, columns);
  const [y, h] = getResizeSpan(asked.y, from.y, from.h, fit.h, Infinity);
  const placed = items.map((p) => (p.id === drag.id ? { ...p, x, y } : p));
  return resizeLayoutItem(placed, host.config(columns), drag.id, w, h);
}

/** Previews the dragged panel at the given cell and size. */
export function updateDrag(
  host: DragHost,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const drag = host.drag;
  if (!drag) return;
  const view = host.view;
  const origin = host.withConstraints(drag.origin, view.bp.name);
  let result;
  if (drag.mode === 'move') {
    result = getMoveResult(host, drag, x, y);
  } else {
    result = getResizeResult(host, drag, origin, { x, y, w, h });
  }
  drag.invalid = Boolean(result.rejected);
  if (!result.rejected) {
    drag.preview = result.items;
    const at = drag.preview.find((p) => p.id === drag.id) as DashboardItem;
    drag.target = { x: at.x, y: at.y, w: at.w, h: at.h };
  }
  host.requestUpdate();
  host.send(
    'layout-change',
    host.change(
      drag.keyboard ? 'keyboard' : drag.mode === 'move' ? 'drag' : 'resize',
      'preview',
      drag.id,
    ),
  );
}

/** Ends the session: commits the preview, or cancels and says where the panel stays. */
export function closeDrag(host: DragHost, commit: boolean): void {
  const drag = host.drag;
  if (!drag) return;
  const item = drag.origin;
  const name = item.title ?? item.id;
  const reason: ChangeReason = drag.keyboard
    ? 'keyboard'
    : drag.mode === 'move'
      ? 'drag'
      : 'resize';
  const kind = drag.mode === 'move' ? 'drag-end' : 'resize-end';
  const final = drag.preview;
  host.drag = null;
  host.tileFor(item.id)?.removeAttribute(STATE[drag.mode]);
  applyOffsetReset(host);
  if (commit && !drag.invalid) {
    host.commit(final, reason, item.id);
    const at = drag.target;
    host.speak(
      drag.mode === 'move'
        ? host.text('dashDropped', { title: name, x: at.x + 1, y: at.y + 1 })
        : host.text('dashResized', { title: name, w: at.w, h: at.h }),
    );
    host.send(kind, { id: item.id, cancelled: false });
  } else {
    host.requestUpdate();
    host.send('layout-change', host.change(reason, 'cancel', item.id));
    host.speak(
      host.text('dashCancelled', {
        title: name,
        x: item.x + 1,
        y: item.y + 1,
      }),
    );
    host.send(kind, { id: item.id, cancelled: true });
  }
}

/** Removes the live drag offsets of every tile. */
function applyOffsetReset(host: DragHost): void {
  for (const tile of host.tiles()) {
    tile.style.removeProperty('--_dx');
    tile.style.removeProperty('--_dy');
  }
}
