import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/**
 * True when a layer inside the picker takes the next Escape, so the overlay
 * must not close on it: the overlay hears the key before the picker does.
 */
export function getEscapeTaken(host: DateTimePickerHost): boolean {
  if (host.keyboardPattern === 'apg') return true;
  const range = host.rangeValue;
  const isTyping = !!(host.typeToJump && host.jumpBuffer);
  const isHalfRange =
    host.escapeBehavior === 'layered' &&
    getSelectionMode(host) === 'range' &&
    !!range?.start &&
    !range.end;
  // Without a layer there is no need to ask where the focus is.
  if (!host.shortcutHelp && !isTyping && !isHalfRange) return false;
  const active = (host.renderRoot as ShadowRoot).activeElement;
  if (active?.closest('[part=shortcuts][open]')) return true;
  return !!active?.closest('[data-cell]') && (isTyping || isHalfRange);
}
