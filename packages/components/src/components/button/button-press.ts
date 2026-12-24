/**
 * Press event types and the two reports the activation guards share. The
 * press lifecycle itself lives in `features/click.ts`.
 */

import type { WarButtonActivateEvent } from './button-state.js';


export { createPressEvent } from '../../functions/events/create-press-event.js';
export { emitIgnored } from '../../functions/events/emit-ignored.js';
export { emitVeto } from '../../functions/events/emit-veto.js';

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

/** What the press controller reads from and reports to its button. */
export interface ButtonPressHost extends HTMLElement {
  doubleClickGuard: number;
  throttleMs: number;
  debounceMs: number;
  debounceMode: 'leading' | 'trailing' | 'both';
  longPressMs: number;
  holdToConfirmMs: number;
  confirmMode: 'two-step' | 'popover' | undefined;
  confirmTimeout: number;
  disarmOnBlur: boolean;
  ripple: boolean;
  rippleMaxConcurrent?: number;
  ripplePoolSize?: number;
  haptic: boolean;
  touchSlop: number;
  rearmOnReenter: boolean;
  pressedClassName: string | undefined;
  onPressStart?: (event: WarButtonPressEvent) => void;
  onPressUp?: (event: WarButtonPressEvent) => void;
  onPressEnd?: (event: WarButtonPressEvent) => void;
  onPressCancel?: (event: WarButtonPressEvent) => void;
  onPressChange?: (pressed: boolean) => void;
  onLongPress?: (event: WarButtonPressEvent) => void;
  onHoldProgress?: (progress: number) => void;
  onHoldConfirm?: () => void;
  onHoldCancel?: (progress: number) => void;
  onBeforeActivate?: (
    event: WarButtonPressEvent,
  ) => boolean | Promise<boolean> | void;
  onActivateIgnored?: (event: WarButtonIgnoredEvent) => void;
  onActivateVetoed?: (event: WarButtonVetoEvent) => void;
  onConfirmDisarm?: (reason: 'timeout' | 'escape' | 'blur') => void;
  requestUpdate(): void;
}

// Names published in 2.0.0.
export { ButtonPressController } from './button-press-controller.js';
export { buttonPressStyles } from './button-press-styles.js';
