import type { AutocompleteHost } from './autocomplete-host.js';
import { emitKeyAction } from './autocomplete-key-dispatch.js';
import { autoCompleteKeyCombo,autoCompleteResolveKeyAction } from './autocomplete-keys.js';

/** Executes applyRunKeyAction for WarAutocomplete. */
export function applyRunKeyAction(host: AutocompleteHost, event: KeyboardEvent): boolean {
  const action = autoCompleteResolveKeyAction(
    autoCompleteKeyCombo(event),
    host.getKeyMap(),
  );
  if (!action) return false;
  if (host.beforeKeyAction?.({ action, key: event.key }) === false) {
    event.preventDefault();
    return true;
  }
  const veto = !host.emit(
    'before-key-action',
    { action, key: event.key },
    { cancelable: true },
  );
  if (veto) {
    event.preventDefault();
    return true;
  }  return emitKeyAction(host, event, action);
}

/** Executes applyJumpBy for WarAutocomplete. */
export function applyJumpBy(host: AutocompleteHost, delta: number): void {
  const count = host.results.length;
  if (count === 0) return;
  const page =
    host.pageJump ??
    Math.max(
      5,
      Math.floor(host.listHeight / Math.max(1, host.itemHeight)) || 5,
    );
  const from =
    host.tracker.index < 0 ? (delta > 0 ? -1 : count) : host.tracker.index;
  let next = Math.min(count - 1, Math.max(0, from + delta * page));
  while (host.results[next]?.disabled && next > 0 && next < count - 1)
    next += delta;
  host.tracker.setActiveIndex(next);
  host.revealActive();
  host.requestUpdate();
}
