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

/** Pointer dragging and resizing of panels, loaded when `editable` is set. */
export function pointerDown(
  host: WarDashboardLayout,
  event: PointerEvent,
  item: DashboardItem,
  mode: Mode,
): void {
  const self = host as unknown as Internals;
  if (event.button !== 0) return;
  self.modality = 'pointer';
  const opts = self.dragOptions;
  if (mode === 'move') {
    if (!dashboardPointerTypeAllowed(event.pointerType || 'mouse', opts.pointerTypes))
      return;
    const panel = event.currentTarget as HTMLElement;
    const hit = event.target as Element;
    if (
      !dashboardCanStartDrag(hit, panel, {
        handle: opts.handle,
        cancel: opts.cancel,
      })
    )
      return;
  }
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
  const grid = self.renderRoot.querySelector<HTMLElement>(
    '.grid',
  ) as HTMLElement;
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
    const drag = self.drag;
    if (!drag) return;
    const locked = dashboardLockAxis(
      e.clientX - drag.startX,
      e.clientY - drag.startY,
      mode === 'move' ? (opts.axis ?? 'none') : 'none',
    );
    const dx = locked.dx;
    const dy = locked.dy;
    const geometry = self.view.geometry;
    const rect = itemPixelRect(geometry, drag.origin);
    const tile = self.tileFor(drag.id);
    if (drag.mode === 'move') {
      tile?.style.setProperty('--_dx', `${dx}px`);
      tile?.style.setProperty('--_dy', `${dy}px`);
      const cell = snapToCell(
        geometry,
        rect.left + dx + geometry.columnWidths[0]! / 2,
        rect.top + dy + geometry.rowHeight / 2,
      );
      if (cell.x !== drag.target.x || cell.y !== drag.target.y)
        self.preview(cell.x, cell.y, drag.origin.w, drag.origin.h);
    } else {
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
  };
  const detach = () => {
    target.removeEventListener('pointermove', move);
    target.removeEventListener('pointerup', up);
    target.removeEventListener('pointercancel', cancel);
    target.removeEventListener('keydown', esc);
  };
  const up = (e: PointerEvent) => {
    detach();
    target.releasePointerCapture?.(e.pointerId);
    if (!started) return;
    const at = self.drag?.target;
    const ok =
      !opts.canDrop || !at || mode !== 'move'
        ? true
        : dashboardValidateDrop(opts.canDrop, { id: item.id, x: at.x, y: at.y }).valid;
    self.finish(ok);
  };
  const cancel = (e: PointerEvent) => {
    detach();
    target.releasePointerCapture?.(e.pointerId);
    if (started) self.finish(false);
  };
  const esc = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !started) return;
    detach();
    self.finish(false);
  };
  void grid;
  target.addEventListener('keydown', esc);
  target.addEventListener('pointermove', move);
  target.addEventListener('pointerup', up);
  target.addEventListener('pointercancel', cancel);
}
