import type { WarTextAreaSendOnEnter } from './text-area-presentation-types.js';

/** Resolves effective `sendOnEnter` mode taking `pattern="chat"` defaults into account. @exception default-path */
export function resolveSendOnEnter(
  sendOnEnter: boolean | string | undefined,
  isChatPattern: boolean,
): WarTextAreaSendOnEnter {
  if (sendOnEnter === false) return 'none';
  if (sendOnEnter === true) return 'enter';
  if (typeof sendOnEnter === 'string') {
    const norm = sendOnEnter.trim().toLowerCase();
    if (
      norm === 'enter' ||
      norm === 'mod-enter' ||
      norm === 'ctrl-enter' ||
      norm === 'meta-enter' ||
      norm === 'shift-enter' ||
      norm === 'none'
    ) {
      return norm;
    }
    if (norm === 'true' || norm === '') return 'enter';
    if (norm === 'false' || norm === 'off') return 'none';
  }
  return isChatPattern ? 'enter' : 'none';
}

/** Checks whether a keyboard event matches the configured send key combination. */
export function getMatchesSendKey(
  event: KeyboardEvent,
  mode: WarTextAreaSendOnEnter,
): boolean {
  if (mode === 'none' || event.key !== 'Enter') return false;
  const mod = event.ctrlKey || event.metaKey;
  switch (mode) {
    case 'enter':
      return !event.shiftKey && !mod && !event.altKey;
    case 'shift-enter':
      return event.shiftKey && !mod && !event.altKey;
    case 'mod-enter':
      return mod && !event.shiftKey && !event.altKey;
    case 'ctrl-enter':
      return (
        event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
      );
    case 'meta-enter':
      return (
        event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
      );
    default:
      return false;
  }
}
