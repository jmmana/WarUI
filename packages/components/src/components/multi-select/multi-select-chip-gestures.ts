import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectCanReorder, multiSelectPointerType } from './ms-pointer.js';

/** Starts the long-press timers of a chip on touch (reorder lift and tag menu). */
export function handleChipPointerDown(host: MultiSelectHost, e: PointerEvent, index: number, drag: boolean): void {
  if (drag && multiSelectPointerType(e.pointerType) === 'touch') {
    host.touchTimer.ms = host.touchReorderDelay;
    host.touchTimer.start(() => host.liftTag(index));
  }
  if (
    !host.tagMenu ||
    multiSelectPointerType(e.pointerType) !== 'touch'
  )
    return;
  host.longPress.ms = host.longPressMs;
  host.longPress.start(() => (host.menuIndex = index));
}

/** Marks the chip being dragged. */
export function handleChipDragStart(host: MultiSelectHost, e: DragEvent, index: number): void {
  host.dragFrom = index;
  (e.currentTarget as HTMLElement).setAttribute('data-dragging', '');
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
}

/** Marks the chip under the pointer as a valid or invalid drop target. */
export function handleChipDragOver(host: MultiSelectHost, e: DragEvent, index: number): void {
  if (host.dragFrom < 0) return;
  const ok = multiSelectCanReorder(
    host.model.values,
    host.dragFrom,
    index,
    new Set(host.pinnedValues),
    host.canReorder,
  );
  const el = e.currentTarget as HTMLElement;
  if (!ok) {
    el.setAttribute('data-invalid', '');
    return;
  }
  e.preventDefault();
  el.setAttribute('data-drop', '');
}

/** Clears the drop markers when the drag leaves a chip. */
export function handleChipDragLeave(e: DragEvent): void {
  (e.currentTarget as HTMLElement).removeAttribute('data-drop');
  (e.currentTarget as HTMLElement).removeAttribute('data-invalid');
}

/** Moves the dragged chip to the drop position. */
export function handleChipDrop(host: MultiSelectHost, e: DragEvent, index: number): void {
  e.preventDefault();
  const from = host.dragFrom;
  host.dragFrom = -1;
  if (from >= 0 && from !== index) host.moveValue(from, index);
  host.requestUpdate();
}

/** Clears the dragging marker when the drag ends. */
export function handleChipDragEnd(host: MultiSelectHost, e: DragEvent): void {
  host.dragFrom = -1;
  (e.currentTarget as HTMLElement).removeAttribute('data-dragging');
}

/** Remembers where a touch is; moving before the pickup cancels it. */
export function handleChipTouchMove(host: MultiSelectHost, e: PointerEvent): void {
  host.lastTouchX = e.clientX;
  // Moving before pickup cancels it so the strip scrolls normally.
  if (host.touchLift < 0 && host.touchTimer.pending) {
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6)
      host.touchTimer.cancel();
  }
}

/** Drops the lifted chip, or cancels the pickup. */
export function handleChipTouchEnd(host: MultiSelectHost, commit: boolean): void {
  host.touchTimer.cancel();
  if (host.touchLift >= 0)
    host.dropLifted(commit ? host.lastTouchX : undefined, commit);
}
