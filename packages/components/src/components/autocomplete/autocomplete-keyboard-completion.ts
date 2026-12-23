import type { AutocompleteHost } from './autocomplete-host.js';
import { applyJumpTo, getEffectiveAutofill, canAcceptGhostKey } from './autocomplete-multi-overflow.js';

/** Handles keys while a completion is pending; true when the key was consumed. */
export function handleCompletionKey(
  host: AutocompleteHost,
  event: KeyboardEvent,
): boolean {
  if (!host.pendingCompletion) return false;
  const caretEnd =
    host.input?.selectionStart === host.input?.value.length ||
    getEffectiveAutofill(host) === 'ghost';
  if (event.key === 'Escape') {
    event.preventDefault();
    host.dismissCompletion();
    return true;
  }
  if (
    getEffectiveAutofill(host) === 'ghost' &&
    canAcceptGhostKey(host, event.key) &&
    caretEnd
  ) {
    event.preventDefault();
    host.acceptCompletion();
    return true;
  }
  if (
    getEffectiveAutofill(host) === 'inline' &&
    (event.key === 'Enter' || event.key === 'Tab')
  ) {
    host.acceptCompletion();
  }
  return false;
}

/** Jumps to the option starting with a typed character in a read-only field. */
export function handleTypeaheadKey(
  host: AutocompleteHost,
  event: KeyboardEvent,
): boolean {
  if (
    host.editable ||
    event.key.length !== 1 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.key === ' '
  )
    return false;
  applyJumpTo(host, event.key);
  event.preventDefault();
  return true;
}
