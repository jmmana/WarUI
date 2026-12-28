import type {
  ChangeReason,
  DashboardItem,
  Drag,
} from './dashboard-layout-types.js';
import {
  moveLayoutItem,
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
  if (mode === 'move' ? !host.canDrag(item) : !host.canResize(item)) {
    if (host.editable && (item.locked || item.static || host.locked))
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
  const cfg = host.config(view.columns);
  const origin = host.withConstraints(drag.origin, view.bp.name);
  let result;
  if (drag.mode === 'move') {
    const cx = Math.min(Math.max(x, 0), view.columns - drag.origin.w);
    result = moveLayoutItem(view.items, cfg, drag.id, cx, Math.max(0, y));
  } else {
    const fit = constrainSize(origin, w, h, view.columns);
    result = resizeLayoutItem(
      view.items,
      cfg,
      drag.id,
      Math.min(fit.w, view.columns - drag.origin.x),
      fit.h,
    );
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
