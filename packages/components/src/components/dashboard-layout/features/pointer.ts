import {
  dashboardCanStartDrag,
  dashboardDragThresholdPassed,
  dashboardLockAxis,
  dashboardPointerTypeAllowed,
  dashboardValidateDrop,
} from '@warlockcode/warui-core/dashboard/drag-policy';
import {
  itemPixelRect,
  snapToCell,
  type GridGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import type {
  DashboardDragOptions,
  DashboardItem,
  WarDashboardLayout,
} from '../war-dashboard-layout.js';

type Mode = 'move' | 'resize';

interface Internals {
  modality: string;
  dragOptions: DashboardDragOptions;
  renderRoot: HTMLElement | DocumentFragment;
  drag: {
    startX: number;
    startY: number;
    id: string;
    mode: Mode;
    origin: DashboardItem;
    target: { x: number; y: number; w: number; h: number };
  } | null;
  view: { geometry: GridGeometry };
  begin(
    item: DashboardItem,
    mode: Mode,
    keyboard: boolean,
    x?: number,
    y?: number,
  ): boolean;
  preview(x: number, y: number, w: number, h: number): void;
  finish(commit: boolean): void;
  tileFor(id: string): HTMLElement | undefined;
}

/** Check that a pointer press may start a move or resize. */
function canStartPointer(
  self: Internals,
  event: PointerEvent,
  mode: Mode,
): boolean {
  if (event.button !== 0) return false;
  self.modality = 'pointer';
  if (mode !== 'move') return true;
  const opts = self.dragOptions;
  if (!dashboardPointerTypeAllowed(event.pointerType || 'mouse', opts.pointerTypes))
    return false;
  return dashboardCanStartDrag(
    event.target as Element,
    event.currentTarget,
    { handle: opts.handle, cancel: opts.cancel },
  );
}

/** Preview the snapped target cell while a panel is moved. */
function updateMovePreview(
  self: Internals,
  drag: NonNullable<Internals['drag']>,
  dx: number,
  dy: number,
): void {
  const geometry = self.view.geometry;
  const rect = itemPixelRect(geometry, drag.origin);
  const tile = self.tileFor(drag.id);
  tile?.style.setProperty('--_dx', `${dx}px`);
  tile?.style.setProperty('--_dy', `${dy}px`);
  const cell = snapToCell(
    geometry,
    rect.left + dx + geometry.columnWidths[0]! / 2,
    rect.top + dy + geometry.rowHeight / 2,
  );
  if (cell.x !== drag.target.x || cell.y !== drag.target.y)
    self.preview(cell.x, cell.y, drag.origin.w, drag.origin.h);
}

/** Preview the snapped target size while a panel is resized. */
function updateResizePreview(
  self: Internals,
  drag: NonNullable<Internals['drag']>,
  dx: number,
  dy: number,
): void {
  const geometry = self.view.geometry;
  const rect = itemPixelRect(geometry, drag.origin);
  const cell = snapToCell(
    geometry,
    rect.left + rect.width + dx - 1,
    rect.top + rect.height + dy - 1,
  );
  const w = cell.x - drag.origin.x + 1;
  const h = cell.y - drag.origin.y + 1;
  if (w !== drag.target.w || h !== drag.target.h)
    self.preview(drag.origin.x, drag.origin.y, w, h);
}

/** Update the drag preview from a pointer move event. */
function updatePreview(self: Internals, e: PointerEvent, mode: Mode): void {
  const drag = self.drag;
  if (!drag) return;
  const locked = dashboardLockAxis(
    e.clientX - drag.startX,
    e.clientY - drag.startY,
    mode === 'move' ? (self.dragOptions.axis ?? 'none') : 'none',
  );
  if (drag.mode === 'move') updateMovePreview(self, drag, locked.dx, locked.dy);
  else updateResizePreview(self, drag, locked.dx, locked.dy);
}

/** Check the optional canDrop policy against the dragged panel's target cell. */
function isDropAllowed(self: Internals, item: DashboardItem, mode: Mode): boolean {
  const canDrop = self.dragOptions.canDrop;
  const at = self.drag?.target;
  if (!canDrop || !at || mode !== 'move') return true;
  return dashboardValidateDrop(canDrop, { id: item.id, x: at.x, y: at.y }).valid;
}

/** Attach the drag listeners to the panel and return a function that removes them. */
function applyPointerListeners(
  target: HTMLElement,
  handlers: {
    move: (e: PointerEvent) => void;
    up: (e: PointerEvent) => void;
    cancel: (e: PointerEvent) => void;
    esc: (e: KeyboardEvent) => void;
  },
): () => void {
  target.addEventListener('keydown', handlers.esc);
  target.addEventListener('pointermove', handlers.move);
  target.addEventListener('pointerup', handlers.up);
  target.addEventListener('pointercancel', handlers.cancel);
  return () => {
    target.removeEventListener('pointermove', handlers.move);
    target.removeEventListener('pointerup', handlers.up);
    target.removeEventListener('pointercancel', handlers.cancel);
    target.removeEventListener('keydown', handlers.esc);
  };
}

/** Pointer dragging and resizing of panels, loaded when `editable` is set. */
export function handlePointerDown(
  host: WarDashboardLayout,
  event: PointerEvent,
  item: DashboardItem,
  mode: Mode,
): void {
  const self = host as unknown as Internals;
  if (!canStartPointer(self, event, mode)) return;
  const opts = self.dragOptions;
  const threshold = mode === 'move' ? (opts.threshold ?? 0) : 0;
  let started = false;
  const sx = event.clientX;
  const sy = event.clientY;
  const target = event.currentTarget as HTMLElement;
  if (threshold <= 0) {
    if (!self.begin(item, mode, false, sx, sy)) return;
    started = true;
  }
  target.setPointerCapture?.(event.pointerId);
  let detach: () => void = () => undefined;
  const move = (e: PointerEvent) => {
    if (!started) {
      if (!dashboardDragThresholdPassed(e.clientX - sx, e.clientY - sy, threshold))
        return;
      if (!self.begin(item, mode, false, sx, sy)) {
        detach();
        return;
      }
      started = true;
    }
    updatePreview(self, e, mode);
  };
  const release = (e: PointerEvent, isCommit: boolean) => {
    detach();
    target.releasePointerCapture?.(e.pointerId);
    if (started) self.finish(isCommit && isDropAllowed(self, item, mode));
  };
  const up = (e: PointerEvent) => release(e, true);
  const cancel = (e: PointerEvent) => release(e, false);
  const esc = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !started) return;
    detach();
    self.finish(false);
  };
  detach = applyPointerListeners(target, { move, up, cancel, esc });
}

export { handlePointerDown as pointerDown };
