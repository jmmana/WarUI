/**
 * Press event types and the two reports the activation guards share. The
 * press lifecycle itself lives in `features/click.ts`.
 */
import { emitButtonEvent } from './button-host.js';
import type { WarButtonActivateEvent } from './button-state.js';
import type { WarButton } from './war-button.js';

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
