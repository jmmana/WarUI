/**
 * Press event types and the two reports the activation guards share. The
 * press lifecycle itself lives in `features/click.ts`.
 */
import { emitButtonEvent } from './button-host.js';
import type { WarButtonActivateEvent } from './button-state.js';
import type { WarButton } from './war-button.js';

export interface WarButtonPressEvent {
  pointerType: WarButtonActivateEvent['pointerType'];
  nativeEvent: Event | undefined;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface WarButtonIgnoredEvent {
  reason: 'double-click' | 'throttle' | 'pending' | 'submit-guard' | 'hold';
}

export interface WarButtonVetoEvent {
  reason: 'false' | 'rejected' | 'prevented' | 'cancelled';
  error?: unknown;
}

/** Creates a cancelable press event for the press callbacks and events. */
export function createPressEvent(
  pointerType: WarButtonPressEvent['pointerType'],
  nativeEvent: Event | undefined,
): WarButtonPressEvent {
  let isPrevented = false;
  return {
    pointerType,
    nativeEvent,
    get defaultPrevented() {
      return isPrevented;
    },
    preventDefault() {
      isPrevented = true;
    },
  };
}

/** Reports an activation dropped by a guard (`onActivateIgnored`, `war-activate-ignored`). */
export function emitIgnored(
  host: WarButton,
  reason: WarButtonIgnoredEvent['reason'],
): void {
  host.onActivateIgnored?.({ reason });
  emitButtonEvent(host, 'activate-ignored', { reason });
}

/** Reports a vetoed activation (`onActivateVetoed`, `war-activate-vetoed`). */
export function emitVeto(
  host: WarButton,
  reason: WarButtonVetoEvent['reason'],
  error?: unknown,
): void {
  host.onActivateVetoed?.({ reason, error });
  emitButtonEvent(host, 'activate-vetoed', { reason, error });
}
