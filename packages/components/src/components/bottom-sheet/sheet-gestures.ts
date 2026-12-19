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

/** Handles onPointerDown callback for WarBottomSheet. */
export function onPointerDown(host: BottomSheetHost, event: PointerEvent): void {
  if (event.button !== 0) return;
  const type = (event.pointerType || 'mouse') as Gesture['type'];
  const path = event.composedPath();
  const inBody = host.body ? path.includes(host.body) : false;
  // Touch on the scrolling body is handled by the touch events below.
  if (type === 'touch' && inBody) return;
  host.applyGesture(
    event.pointerId,
    type,
    event.clientX,
    event.clientY,
    path,
  );
}

/** Handles onPointerMove callback for WarBottomSheet. */
export function onPointerMove(host: BottomSheetHost, event: PointerEvent): void {
  if (host.gesture?.pointer !== event.pointerId) return;
  const was = host.gesture.mode;
  if (host.updateGesture(event.clientX, event.clientY, event.timeStamp)) {
    if (was === 'pending') host.surface?.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }
}

/** Handles onPointerEnd callback for WarBottomSheet. */
export function onPointerEnd(host: BottomSheetHost, event: PointerEvent): void {
  if (host.gesture?.pointer !== event.pointerId) return;
  host.handleGesture(
    event.timeStamp,
    event.type === 'pointercancel' ||
      (event.type === 'lostpointercapture' && event.buttons !== 0),
  );
}

/** Handles onTouchStart callback for WarBottomSheet. */
export function onTouchStart(host: BottomSheetHost, event: TouchEvent): void {
  const touch = event.changedTouches[0];
  const path = event.composedPath();
  if (!touch || !host.body || !path.includes(host.body)) return;
  host.applyGesture(
    -1 - touch.identifier,
    'touch',
    touch.clientX,
    touch.clientY,
    path,
  );
}

/** Handles onTouchMove callback for WarBottomSheet. */
export function onTouchMove(host: BottomSheetHost, event: TouchEvent): void {
  for (const touch of event.changedTouches)
    if (host.gesture?.pointer === -1 - touch.identifier)
      if (
        host.updateGesture(touch.clientX, touch.clientY, event.timeStamp) &&
        event.cancelable
      )
        event.preventDefault();
}

/** Handles onTouchEnd callback for WarBottomSheet. */
export function onTouchEnd(host: BottomSheetHost, event: TouchEvent): void {
  for (const touch of event.changedTouches)
    if (host.gesture?.pointer === -1 - touch.identifier)
      host.handleGesture(event.timeStamp, event.type === 'touchcancel');
}

/** Executes release for WarBottomSheet. */
export function release(host: BottomSheetHost): void {
  host.gesture = null;
}
