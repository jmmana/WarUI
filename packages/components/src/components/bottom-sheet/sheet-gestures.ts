import type * as Gestures from './features/gestures.js';
import type { Gesture } from './sheet-types.js';
import type { BottomSheetHost } from './sheet-host.js';
import type { WarBottomSheet } from './war-bottom-sheet.js';

/** Executes startGesture for WarBottomSheet. */
export function startGesture(host: BottomSheetHost, pointer: number, type: Gesture['type'], x: number, y: number, path: EventTarget[],): boolean {
  return (
    host.feature<typeof Gestures>('gestures')?.startGesture(
      host as unknown as WarBottomSheet,
      pointer,
      type,
      x,
      y,
      path,
    ) ?? false
  );
}

/** Executes moveGesture for WarBottomSheet. */
export function moveGesture(host: BottomSheetHost, x: number, y: number, time: number): boolean {
  return (
    host.feature<typeof Gestures>('gestures')?.moveGesture(
      host as unknown as WarBottomSheet,
      x,
      y,
      time,
    ) ?? false
  );
}

/** Computes canDragDismiss for WarBottomSheet. */
export function canDragDismiss(host: BottomSheetHost): boolean {
  return host.dismissible && host.dragDismiss;
}

/** Executes endGesture for WarBottomSheet. */
export function endGesture(host: BottomSheetHost, time: number, cancelled: boolean): void {
  host.feature<typeof Gestures>('gestures')?.endGesture(
    host as unknown as WarBottomSheet,
    time,
    cancelled,
  );
}

export {
  handlePointerDown as onPointerDown,
  handlePointerMove as onPointerMove,
  handlePointerEnd as onPointerEnd,
  handleTouchStart as onTouchStart,
  handleTouchMove as onTouchMove,
  handleTouchEnd as onTouchEnd,
} from './sheet-gesture-events.js';

/** Executes release for WarBottomSheet. */
export function release(host: BottomSheetHost): void {
  host.gesture = null;
}
