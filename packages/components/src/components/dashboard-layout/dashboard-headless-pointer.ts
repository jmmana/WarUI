import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import {
  itemPixelRect,
  snapToCell,
  type GridGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';

interface PointerTarget {
  rtl: boolean;
  geometry(): GridGeometry;
  move(x: number, y: number): void;
  resize(w: number, h: number): void;
  release(commit: boolean): void;
}

/** Moves or resizes a headless panel with the pointer until it is let go. */
export function handleHeadlessPointer(
  event: PointerEvent,
  item: LayoutItem,
  mode: 'move' | 'resize',
  target: PointerTarget,
): void {
  const start = itemPixelRect(target.geometry(), item);
  const view = (event.target as Node).ownerDocument!;
  const move = (e: Event) => {
    const dx = (e as PointerEvent).clientX - event.clientX;
    const dy = (e as PointerEvent).clientY - event.clientY;
    const geometry = target.geometry();
    if (mode === 'move') {
      const half = geometry.columnWidths[0]! / 2;
      const at = snapToCell(
        geometry,
        start.left + dx + (target.rtl ? start.width - half : half),
        start.top + dy + geometry.rowHeight / 2,
      );
      target.move(at.x, at.y);
    } else {
      const at = snapToCell(
        geometry,
        start.left + dx + (target.rtl ? 1 : start.width - 1),
        start.top + start.height + dy - 1,
      );
      target.resize(at.x - item.x + 1, at.y - item.y + 1);
    }
  };
  const stop = (e: Event) => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', stop);
    view.removeEventListener('pointercancel', stop);
    target.release(e.type === 'pointerup');
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', stop);
  view.addEventListener('pointercancel', stop);
}
