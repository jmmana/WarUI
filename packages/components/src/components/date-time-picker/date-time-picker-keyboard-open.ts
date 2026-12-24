import type { DateTimePickerHost } from './date-time-picker-host.js';

/** Closes the popup with Alt+ArrowUp; true when the key did it. */
export function handleCloseKey(
  host: DateTimePickerHost,
  event: KeyboardEvent,
): boolean {
  // A command bound to the chord has already taken it.
  if (event.defaultPrevented || !event.altKey || event.key !== 'ArrowUp')
    return false;
  if (!host.open || host.display !== 'popup') return false;
  event.preventDefault();
  host.openCause = 'keyboard';
  host.hide({ reason: 'keyboard' });
  // A canceled close reports nothing.
  if (host.open) host.openCause = undefined;
  return true;
}
