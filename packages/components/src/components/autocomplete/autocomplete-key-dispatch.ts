import type { AutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteKeyAction } from './autocomplete-keys.js';
import { applyJumpBy } from './autocomplete-key-actions.js';

/** Moves to the first or last option when Home or End target the list. */
function applyJumpToEdgeOption(
  host: AutocompleteHost,
  event: KeyboardEvent,
  action: AutoCompleteKeyAction,
): boolean {
  if (
    host.homeEndTarget === 'caret' ||
    !host.open ||
    host.results.length === 0
  )
    return false;
  event.preventDefault();
  host.tracker.setActiveIndex(
    action === 'first' ? 0 : host.results.length - 1,
  );
  host.revealActive();
  host.requestUpdate();
  return true;
}

/** Opens and steps the active option unless the key is the native arrow. */
function applyStepOnKey(
  host: AutocompleteHost,
  event: KeyboardEvent,
  nativeKey: string,
  delta: 1 | -1,
): boolean {
  if (event.key === nativeKey) return false;
  event.preventDefault();
  if (!host.open) host.setOpen(true);
  host.move(delta);
  return true;
}

/** Moves, opens or closes the list for a resolved key action; false when not handled. */
export function emitKeyAction(
  host: AutocompleteHost,
  event: KeyboardEvent,
  action: AutoCompleteKeyAction,
): boolean {
  switch (action) {
    case 'pageNext':
    case 'pagePrevious':
      event.preventDefault();
      if (!host.open) host.setOpen(true);
      applyJumpBy(host, action === 'pageNext' ? 1 : -1);
      return true;
    case 'first':
    case 'last':
      return applyJumpToEdgeOption(host, event, action);
    case 'open':
      event.preventDefault();
      host.setOpen(true);
      return true;
    case 'closeAlt':
      event.preventDefault();
      host.setOpen(false);
      return true;
    case 'next':
      return applyStepOnKey(host, event, 'ArrowDown', 1);
    case 'previous':
      return applyStepOnKey(host, event, 'ArrowUp', -1);
    default:
      return false;
  }
}
