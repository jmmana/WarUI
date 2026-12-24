import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/**
 * True when a layer inside the picker takes the next Escape, so the overlay
 * must not close on it: the overlay hears the key before the picker does.
 */
export function getEscapeTaken(host: DateTimePickerHost): boolean {
  if (host.keyboardPattern === 'apg') return true;
  // A removed picker can still hold its listener, and has nothing focused.
  if (!host.isConnected) return false;
  const active = (host.renderRoot as ShadowRoot).activeElement;
  if (active?.closest('[part=shortcuts][open]')) return true;
  if (!active?.closest('[data-cell]')) return false;
  if (host.typeToJump && host.jumpBuffer) return true;
  const range = host.rangeValue;
  return (
    host.escapeBehavior === 'layered' &&
    getSelectionMode(host) === 'range' &&
    !!range?.start &&
    !range.end
  );
}
