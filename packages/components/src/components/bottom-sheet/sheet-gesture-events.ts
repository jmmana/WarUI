import type { Gesture } from './sheet-types.js';
import type { BottomSheetHost } from './sheet-host.js';

/** Starts tracking a press on the surface; touch on the body uses the touch handlers. */
export function handlePointerDown(host: BottomSheetHost, event: PointerEvent): void {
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

/** Moves the gesture and captures the pointer once it drags. */
export function handlePointerMove(host: BottomSheetHost, event: PointerEvent): void {
  if (host.gesture?.pointer !== event.pointerId) return;
  const was = host.gesture.mode;
  if (host.updateGesture(event.clientX, event.clientY, event.timeStamp)) {
    if (was === 'pending') host.surface?.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }
}

/** Ends or cancels the tracked gesture. */
export function handlePointerEnd(host: BottomSheetHost, event: PointerEvent): void {
  if (host.gesture?.pointer !== event.pointerId) return;
  host.handleGesture(
    event.timeStamp,
    event.type === 'pointercancel' ||
      (event.type === 'lostpointercapture' && event.buttons !== 0),
  );
}

/** Starts tracking a touch on the scrolling body. */
export function handleTouchStart(host: BottomSheetHost, event: TouchEvent): void {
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

/** Moves a touch gesture; blocks scrolling while it drags. */
export function handleTouchMove(host: BottomSheetHost, event: TouchEvent): void {
  for (const touch of event.changedTouches)
    if (host.gesture?.pointer === -1 - touch.identifier)
      if (
        host.updateGesture(touch.clientX, touch.clientY, event.timeStamp) &&
        event.cancelable
      )
        event.preventDefault();
}

/** Ends or cancels a touch gesture. */
export function handleTouchEnd(host: BottomSheetHost, event: TouchEvent): void {
  for (const touch of event.changedTouches)
    if (host.gesture?.pointer === -1 - touch.identifier)
      host.handleGesture(event.timeStamp, event.type === 'touchcancel');
}
