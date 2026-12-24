import type { DateTimePickerHost } from './date-time-picker-host.js';

/**
 * Runs what a key asks of the popup, naming its cause for `open-change`. A call
 * that leaves `open` as it was (already open, locked, inline or canceled) keeps
 * no cause, so a later change is not blamed on the key.
 */
export function handleCausedOpen(
  host: DateTimePickerHost,
  cause: 'keyboard' | 'escape',
  run: () => void,
): void {
  const wasOpen = host.open;
  host.openCause = cause;
  run();
  if (host.open === wasOpen) host.openCause = undefined;
}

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
  handleCausedOpen(host, 'keyboard', () => host.hide({ reason: 'keyboard' }));
  return true;
}
