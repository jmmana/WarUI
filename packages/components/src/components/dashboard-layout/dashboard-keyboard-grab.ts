/** Pick up, move, resize, drop and cancel with the keyboard. */
import { devWarn } from '../../base/dev-warn.js';
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { computeStackedSwap, getReadingOrder, type DashboardArrow } from './dashboard-keyboard-geometry.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import type { DashboardRefusal } from './dashboard-keyboard-types.js';
import { closeDrag, createDrag, updateDrag } from './drag-session.js';
import type { DashboardItem, Drag } from './dashboard-layout-types.js';

const STEPS: Record<DashboardArrow, [number, number]> = {
  left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1],
};

/** The keyboard grab in progress. */
export const getGrab = (ctx: KeyboardContext): Drag | null =>
  ctx.host.drag?.keyboard ? ctx.host.drag : null;

/** The arrow in logical terms: mirrored in right-to-left unless the page says not to. */
export function getLogicalStep(ctx: KeyboardContext, arrow: DashboardArrow): [number, number] {
  const [x, y] = STEPS[arrow];
  return [ctx.isRtl && ctx.options.rtlArrowMapping !== 'logical' ? -x : x, y];
}

/** Why a panel refuses, and the text that says it. */
function refusePanel(ctx: KeyboardContext, action: 'grab' | 'resize', item: DashboardItem): void {
  const [reason, key]: [DashboardRefusal, string] = item.static
    ? ['static', 'dashKbStatic']
    : item.locked || ctx.host.locked
      ? ['locked', 'dashKbLocked']
      : action === 'grab'
        ? ['not-draggable', 'dashKbNoDrag']
        : ['not-resizable', 'dashKbNoResize'];
  ctx.refuse(action, item.id, reason, key);
}

/** A grab in one column: the element's own drag is off there. */
function createStackedGrab(ctx: KeyboardContext, item: DashboardItem): boolean {
  if (item.static || item.locked || ctx.host.locked || item.draggable === false) return false;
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

/** Picks a panel up. */
export function createGrab(ctx: KeyboardContext, id: string): boolean {
  const item = ctx.getPanel(id);
  if (!item || ctx.host.drag || !ctx.element.editable) return false;
  const isGrabbed = ctx.host.view.stacked
    ? createStackedGrab(ctx, item)
    : ctx.applyQuietly(() => createDrag(ctx.host, item, 'move', true));
  if (!isGrabbed) {
    refusePanel(ctx, 'grab', item);
    return false;
  }
  ctx.emit('war-panel-grab', { id });
  ctx.say('dashKbGrab', ctx.getValues(id, item));
  return true;
}

/** Puts the grabbed panel where its preview is. */
export function applyDrop(ctx: KeyboardContext): boolean {
  const drag = getGrab(ctx);
  if (!drag) return false;
  const { id, target } = drag;
  const values = ctx.getValues(id, target);
  ctx.applyQuietly(() => closeDrag(ctx.host, true));
  ctx.emit('war-panel-drop', { id, ...target });
  ctx.say('dashKbDrop', values);
  void ctx.element.updateComplete.then(() => focusTileById(ctx, id));
  return true;
}

/** Returns the grabbed panel to where it was. */
export function closeGrab(ctx: KeyboardContext, reason = 'key'): boolean {
  const drag = getGrab(ctx);
  if (!drag) return false;
  const { id, origin } = drag;
  ctx.applyQuietly(() => closeDrag(ctx.host, false));
  ctx.emit('war-panel-grab-cancel', { id, reason });
  ctx.say('dashKbCancel', ctx.getValues(id, origin));
  return true;
}

/** Shows the step: focus stays, the preview is told. */
function emitStep(ctx: KeyboardContext, id: string, layout: DashboardItem[]): void {
  ctx.emit('war-panel-move-preview', { id, layout });
  void ctx.element.updateComplete.then(() => {
    if (ctx.host.drag?.id === id) focusTileById(ctx, id);
  });
}

/** Up and down swap neighbours in one column; the rest is refused. */
function applyStackedStep(ctx: KeyboardContext, drag: Drag, arrow: DashboardArrow, isResize: boolean): void {
  const isSideways = arrow === 'left' || arrow === 'right';
  if (isResize || isSideways) {
    ctx.refuse(isResize ? 'resize' : 'move', drag.id, 'single-column', 'dashKbSingle');
    return;
  }
  const next = computeStackedSwap(drag.preview, drag.id, arrow === 'up' ? -1 : 1);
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

/** Previews a place and size measured from where the panel is now, not where it started. */
function updatePreview(ctx: KeyboardContext, drag: Drag, at: Drag['target'], mode: Drag['mode']): boolean {
  const { origin, target, preview } = drag;
  drag.origin = { ...origin, ...target };
  drag.mode = mode;
  ctx.applyQuietly(() => updateDrag(ctx.host, at.x, at.y, at.w, at.h));
  drag.origin = origin;
  const next = drag.target;
  const isMoved =
    !drag.invalid && (['x', 'y', 'w', 'h'] as const).some((k) => next[k] !== target[k]);
  if (!isMoved) Object.assign(drag, { invalid: false, preview, target });
  return isMoved;
}

/** Moves the grabbed panel one step. */
export function applyMoveStep(ctx: KeyboardContext, arrow: DashboardArrow): void {
  const drag = getGrab(ctx);
  if (!drag) return;
  if (ctx.host.view.stacked) return applyStackedStep(ctx, drag, arrow, false);
  const [dx, dy] = getLogicalStep(ctx, arrow);
  const step = ctx.options.moveStep ?? 1;
  const t = drag.target;
  const at = {
    ...t,
    x: Math.min(Math.max(t.x + dx * step, 0), ctx.host.view.columns - t.w),
    y: Math.max(t.y + dy * step, 0),
  };
  const isSame = at.x === t.x && at.y === t.y;
  if (isSame || !updatePreview(ctx, drag, at, 'move'))
    return ctx.refuse('move', drag.id, 'blocked', 'dashKbBlocked');
  const key = ctx.options.verbosity === 'terse' ? 'dashKbStepTerse' : 'dashKbStep';
  ctx.say(key, ctx.getValues(drag.id, drag.target));
  emitStep(ctx, drag.id, drag.preview);
}

/** The rectangle one resize step asks for, from the anchor the page chose. */
function getResizeRect(ctx: KeyboardContext, at: Drag['target'], arrow: DashboardArrow): Drag['target'] {
  const [dx, dy] = getLogicalStep(ctx, arrow);
  const step = ctx.options.resizeStep ?? 1;
  if (ctx.options.resizeAnchor !== 'top-left')
    return { ...at, w: Math.max(1, at.w + dx * step), h: Math.max(1, at.h + dy * step) };
  const x = Math.max(0, at.x + dx * step);
  const y = Math.max(0, at.y + dy * step);
  return { x, y, w: Math.max(1, at.w + at.x - x), h: Math.max(1, at.h + at.y - y) };
}

/** Grows or shrinks the panel of the running grab, and says the size. */
function applyStretch(ctx: KeyboardContext, drag: Drag, arrow: DashboardArrow): boolean {
  const before = drag.target;
  const item = ctx.getPanel(drag.id) ?? drag.origin;
  if ((item.minW ?? 0) > (item.maxW ?? Infinity) || (item.minH ?? 0) > (item.maxH ?? Infinity))
    devWarn('dashboard-layout', `panel "${drag.id}": a minimum size is above its maximum`);
  const isDone = updatePreview(ctx, drag, getResizeRect(ctx, before, arrow), 'resize');
  const values = {
    ...ctx.getValues(drag.id, drag.target),
    maxw: item.maxW ?? ctx.host.view.columns,
  };
  if (!isDone) {
    ctx.emit('war-action-refused', { action: 'resize', id: drag.id, reason: 'limit' });
    ctx.say('dashKbLimit', values);
    return false;
  }
  const { w, h } = drag.target;
  ctx.emit('war-panel-resize', { id: drag.id, from: { w: before.w, h: before.h }, to: { w, h } });
  ctx.say('dashKbResize', values);
  return true;
}

/** Shift+arrow: resizes the grabbed panel, or the focused one at once. */
export function applyResizeStep(ctx: KeyboardContext, id: string, arrow: DashboardArrow): void {
  const running = getGrab(ctx);
  const item = ctx.getPanel(id);
  if (!item || !ctx.element.editable || (!running && ctx.options.isGrabRequiredToResize)) return;
  if (ctx.host.view.stacked) return ctx.refuse('resize', id, 'single-column', 'dashKbSingle');
  if (running) {
    if (ctx.applyQuietly(() => ctx.host.canResize(running.origin)) === false)
      return refusePanel(ctx, 'resize', running.origin);
    applyStretch(ctx, running, arrow);
    emitStep(ctx, running.id, running.preview);
    return;
  }
  if (ctx.host.drag) return;
  if (!ctx.applyQuietly(() => createDrag(ctx.host, item, 'resize', true)))
    return refusePanel(ctx, 'resize', item);
  const drag = ctx.host.drag as unknown as Drag;
  const isDone = applyStretch(ctx, drag, arrow);
  ctx.applyQuietly(() => closeDrag(ctx.host, isDone));
  void ctx.element.updateComplete.then(() => focusTileById(ctx, id));
}
