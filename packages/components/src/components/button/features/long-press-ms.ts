/** Long press (`long-press-ms`, `onLongPress`, `war-long-press`): fires instead of the click. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent, getButtonRuntime } from '../button-host.js';
import { createPressEvent } from '../button-press.js';
import type { WarButton } from '../war-button.js';

const TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();

/** Arms the long-press timer of a press. */
export function handleLongPressStart(host: WarButton, native: Event | undefined): void {
  if (!(host.longPressMs > 0)) return;
  TIMERS.set(
    host,
    setTimeout(() => {
      const runtime = getButtonRuntime(host);
      runtime.swallowClick = true;
      const event = createPressEvent(runtime.pointerType ?? 'virtual', native);
      host.onLongPress?.(event);
      emitButtonEvent(host, 'long-press', event);
    }, host.longPressMs),
  );
}

/** Disarms the long-press timer. */
export function handleLongPressEnd(host: WarButton): void {
  clearTimeout(TIMERS.get(host));
}

/** Loads activation and clears the timer on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return { hostDisconnected: () => handleLongPressEnd(host) };
}
