import { type GridGeometry, itemPixelRect, snapToCell } from './grid-geometry.js';

/** Selector that never starts a drag (form controls and links). */
export const dashboardDefaultCancelSelector =
  'button, input, select, textarea, a[href], [contenteditable]:not([contenteditable="false"]), [data-no-drag]';


interface Closest {
  closest(selector: string): unknown;
}


export interface DashboardDragStartOptions {
  handle?: string;
  cancel?: string;
}


/** F02 + F03: may a pointer press on `target` begin a drag? */
export function dashboardCanStartDrag(
  target: Closest,
  panel: unknown,
  options: DashboardDragStartOptions = {},
): boolean {
  const cancel = options.cancel
    ? `${dashboardDefaultCancelSelector}, ${options.cancel}`
    : dashboardDefaultCancelSelector;
  const blocked = target.closest(cancel);
  if (blocked && blocked !== panel) return false;
  if (!options.handle) return true;
  const hit = target.closest(options.handle);
  return Boolean(hit);
}


/** F01: the cell a panel lands on after moving by a pixel delta. */
export function dashboardDragCell(
  geometry: GridGeometry,
  origin: { x: number; y: number; w: number; h: number },
  dx: number,
  dy: number,
): { x: number; y: number } {
  const rect = itemPixelRect(geometry, origin);
  const cell = snapToCell(
    geometry,
    rect.left + dx + (geometry.columnWidths[0] ?? 0) / 2,
    rect.top + dy + geometry.rowHeight / 2,
  );
  return { x: cell.x, y: cell.y };
}


/** F04: pixel rectangle of the placeholder for a target cell rect. */
export function dashboardPlaceholderRect(
  geometry: GridGeometry,
  target: { x: number; y: number; w: number; h: number },
) {
  return itemPixelRect(geometry, target);
}


/** F05: snap a value to a step (0.5 means half cells). */
export function dashboardSnapValue(value: number, step = 1): number {
  const s = step > 0 ? step : 1;
  return Math.round(value / s) * s;
}


/** F06: effective drag capabilities of a panel. */
export function dashboardPanelDragPolicy(panel: {
  static?: boolean;
  locked?: boolean;
  draggable?: boolean;
}): { draggable: boolean; displaceable: boolean } {
  const frozen = Boolean(panel.static || panel.locked);
  return {
    draggable: !frozen && panel.draggable !== false,
    displaceable: !panel.static,
  };
}


/** F07: touch-action for a handle or body surface. */
export function dashboardTouchAction(isHandle: boolean, pointerType: string): string {
  if (pointerType !== 'touch') return 'auto';
  return isHandle ? 'none' : 'pan-y';
}


/** F08: pointer types allowed to start a drag. */
export function dashboardPointerTypeAllowed(
  type: string,
  allowed: readonly string[] = ['mouse', 'touch', 'pen'],
): boolean {
  return allowed.includes(type);
}


/** F09: has the pointer travelled far enough to start a drag? */
export function dashboardDragThresholdPassed(dx: number, dy: number, threshold = 4): boolean {
  return Math.hypot(dx, dy) >= threshold;
}


export interface DashboardHoldState {
  status: 'waiting' | 'active' | 'aborted';
  elapsed: number;
}


/** F10: press-and-hold tracker with a movement tolerance. */
export function dashboardCreateHoldTracker(delay: number, tolerance = 8) {
  let status: DashboardHoldState['status'] = delay <= 0 ? 'active' : 'waiting';
  let elapsed = 0;
  return {
    advance(ms: number, dx = 0, dy = 0): DashboardHoldState {
      if (status === 'waiting') {
        if (Math.hypot(dx, dy) > tolerance) status = 'aborted';
        else {
          elapsed += ms;
          if (elapsed >= delay) status = 'active';
        }
      }
      return { status, elapsed };
    },
    state: (): DashboardHoldState => ({ status, elapsed }),
  };
}
