/** The keyboard grab in one column, where the element's own drag is off. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import {
  computeStackedSwap,
  getReadingOrder,
  type DashboardArrow,
} from './dashboard-keyboard-geometry.js';
import type { DashboardItem, Drag } from './dashboard-layout-types.js';

const releases = new WeakMap<KeyboardContext, () => void>();

/** The element's edit rules end a drag it may not make: allows this one until it ends. */
function setStackedPermission(ctx: KeyboardContext, id: string): void {
  const own = ctx.element as unknown as {
    canDrag?: (item: DashboardItem) => boolean;
  };
  const before = Object.getOwnPropertyDescriptor(own, 'canDrag');
  const ask = ctx.host.canDrag;
  own.canDrag = (item) => item.id === id || ask.call(ctx.element, item);
  releases.set(ctx, () => {
    if (before) Object.defineProperty(own, 'canDrag', before);
    else delete own.canDrag;
    releases.delete(ctx);
  });
}

/** A grab in one column: the element's own drag is off there. */
export function createStackedGrab(
  ctx: KeyboardContext,
  item: DashboardItem,
): boolean {
  if (item.static || item.locked || ctx.host.locked || item.draggable === false)
    return false;
  setStackedPermission(ctx, item.id);
  ctx.host.drag = {
    id: item.id,
    mode: 'move',
    keyboard: true,
    origin: { ...item },
    startX: 0,
    startY: 0,
    preview: ctx.items.map((p) => ({ ...p })),
    invalid: false,
    target: { x: item.x, y: item.y, w: item.w, h: item.h },
  };
  ctx.host.requestUpdate();
  return true;
}

/** Takes back the permission a stacked grab asked for. */
export function closeStackedPermission(ctx: KeyboardContext): void {
  releases.get(ctx)?.();
}

/** Shows the step: focus stays, the preview is told. */
export function emitStep(
  ctx: KeyboardContext,
  id: string,
  layout: DashboardItem[],
): void {
  ctx.emit('war-panel-move-preview', { id, layout });
  void ctx.element.updateComplete.then(() => {
    if (ctx.host.drag?.id === id) focusTileById(ctx, id);
  });
}

/** Up and down swap neighbours in one column; the rest is refused. */
export function applyStackedStep(
  ctx: KeyboardContext,
  drag: Drag,
  arrow: DashboardArrow,
  isResize: boolean,
): void {
  const isSideways = arrow === 'left' || arrow === 'right';
  if (isResize || isSideways) {
    ctx.refuse(
      isResize ? 'resize' : 'move',
      drag.id,
      'single-column',
      'dashKbSingle',
    );
    return;
  }
  const next = computeStackedSwap(
    drag.preview,
    drag.id,
    arrow === 'up' ? -1 : 1,
  );
  if (!next) return ctx.refuse('move', drag.id, 'blocked', 'dashKbBlocked');
  drag.preview = next;
  const at = next.find((p) => p.id === drag.id) as DashboardItem;
  drag.target = { x: at.x, y: at.y, w: at.w, h: at.h };
  ctx.host.requestUpdate();
  const position = getReadingOrder(next).findIndex((p) => p.id === drag.id) + 1;
  ctx.emit('war-panel-reorder', { id: drag.id, position, count: next.length });
  ctx.say('dashKbPosition', { pos: position, count: next.length });
  emitStep(ctx, drag.id, next);
}
