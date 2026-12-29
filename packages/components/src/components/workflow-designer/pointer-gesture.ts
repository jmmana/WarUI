/** One pointer from its press until it lifts or the gesture is taken away. */
import {
  handleCancel,
  handleGestureEnd,
  setGesture,
  type Gesture,
} from './gesture.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export interface PointerGesture {
  readonly kind: Gesture['kind'];
  readonly id: string;
  /** The press passed the drag threshold. */
  begin?: () => void;
  move: (event: PointerEvent) => void;
  drop: (event: PointerEvent) => void;
  /** Removes what the gesture drew. */
  clear: () => void;
}

/**
 * Follows the pointer of `start`. Nothing happens under the drag threshold.
 * A gesture the platform or the page takes away is cancelled as external.
 */
export function handlePointer(
  host: WarWorkflowDesigner,
  start: PointerEvent,
  { kind, id, begin, move, drop, clear }: PointerGesture,
): void {
  const view = host.ownerDocument.defaultView!;
  let isMoving = false;
  const follow = (event: PointerEvent) => {
    if (event.pointerId !== start.pointerId) return;
    if (!isMoving) {
      const x = event.clientX - start.clientX;
      const y = event.clientY - start.clientY;
      if (Math.hypot(x, y) <= (host.options.dragThreshold ?? 4)) return;
      isMoving = true;
      setGesture(host, { kind, ids: [id], close });
      begin?.();
    }
    move(event);
  };
  const close = () => {
    view.removeEventListener('pointermove', follow);
    view.removeEventListener('pointerup', release);
    view.removeEventListener('pointercancel', abandon);
    view.removeEventListener('blur', handleLoss);
    host.removeController(watcher);
    clear();
  };
  const handleLoss = () => {
    if (!isMoving || !handleCancel(host, 'external')) close();
  };
  const abandon = (event: PointerEvent) => {
    if (event.pointerId === start.pointerId) handleLoss();
  };
  const release = (event: PointerEvent) => {
    if (event.pointerId !== start.pointerId) return;
    if (isMoving) handleGestureEnd(host);
    close();
    if (isMoving && !host.isLocked) drop(event);
  };
  const watcher = {
    hostDisconnected: handleLoss,
    hostUpdate: () => void (host.isLocked && handleLoss()),
  };
  view.addEventListener('pointermove', follow);
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', abandon);
  view.addEventListener('blur', handleLoss);
  host.addController(watcher);
}
