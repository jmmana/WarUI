import { featureModule } from '../../base/features.js';
import { getButtonRuntime, isButtonBlocked } from './button-host.js';
import { createPressEvent } from './button-press.js';
import { type WarButtonActivateEvent } from './button-state.js';
import type { WarButton } from './war-button.js';
import type * as HoldToConfirmMs from './features/hold-to-confirm-ms.js';
import type * as LongPressMs from './features/long-press-ms.js';
import type * as PressEvents from './features/press-events.js';
import type * as Ripple from './features/ripple.js';
import { handleActivateRequest } from './features/click.js';

export type PointerKind = WarButtonActivateEvent['pointerType'];

export const ORIGINS = new WeakMap<WarButton, { x: number; y: number }>();

/** Marks the press state and reports it through `onPressChange`. */
export function setPressing(host: WarButton, pressing: boolean): void {
  getButtonRuntime(host).pressing = pressing;
  host.onPressChange?.(pressing);
  host.requestUpdate();
}

/** Starts a press; false when an `onPressStart` handler prevented it. */
export function handlePressStart(
  host: WarButton,
  type: PointerKind,
  native?: Event,
): boolean {
  const runtime = getButtonRuntime(host);
  if (runtime.pressing) return true;
  runtime.pointerType = type;
  runtime.swallowClick = runtime.outside = false;
  const event = createPressEvent(type, native);
  featureModule<typeof PressEvents>(host, 'pressEvents')?.emitPressEvent(
    host,
    'start',
    event,
  );
  if (event.defaultPrevented) {
    runtime.swallowClick = true;
    return false;
  }
  const pointer = native as PointerEvent | undefined;
  ORIGINS.set(host, { x: pointer?.clientX ?? 0, y: pointer?.clientY ?? 0 });
  setPressing(host, true);
  featureModule<typeof Ripple>(host, 'ripple')?.createRipple(
    host,
    type === 'keyboard' ? undefined : pointer,
  );
  featureModule<typeof LongPressMs>(host, 'longPressMs')?.handleLongPressStart(
    host,
    native,
  );
  featureModule<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.handleHoldStart(host);
  return true;
}

/** Ends the press; `released` means the release happened over the button. */
export function handlePressEnd(
  host: WarButton,
  released: boolean,
  native?: Event,
): void {
  const runtime = getButtonRuntime(host);
  if (!runtime.pressing) return;
  featureModule<typeof LongPressMs>(host, 'longPressMs')?.handleLongPressEnd(host);
  if (!released) runtime.swallowClick = true;
  const events = featureModule<typeof PressEvents>(host, 'pressEvents');
  const event = createPressEvent(runtime.pointerType ?? 'virtual', native);
  events?.emitPressEvent(host, released ? 'up' : 'cancel', event);
  featureModule<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.handleHoldEnd(host);
  events?.emitPressEvent(host, 'end', event);
  setPressing(host, false);
}

/** Cancels a touch press that moved further than `touch-slop`. */
export function handlePointerMove(host: WarButton, event: PointerEvent): void {
  const origin = ORIGINS.get(host);
  if (!getButtonRuntime(host).pressing || event.pointerType !== 'touch') return;
  const distance = Math.hypot(
    event.clientX - (origin?.x ?? 0),
    event.clientY - (origin?.y ?? 0),
  );
  if (distance > host.touchSlop) handlePressEnd(host, false, event);
}

/** Starts a pointer press with the primary button unless blocked. */
export function handlePointerDown(host: WarButton, event: PointerEvent): void {
  if (isButtonBlocked(host)) {
    event.preventDefault();
    return;
  }
  if (event.button > 0) return;
  const type = event.pointerType;
  handlePressStart(host, type === 'touch' || type === 'pen' ? type : 'mouse', event);
}

/** Reproduces the full press lifecycle, then activates. */
export async function handlePressRequest(host: WarButton): Promise<boolean> {
  await host.updateComplete;
  if (isButtonBlocked(host) || !handlePressStart(host, 'virtual')) return false;
  handlePressEnd(host, true);
  return handleActivateRequest(host);
}
