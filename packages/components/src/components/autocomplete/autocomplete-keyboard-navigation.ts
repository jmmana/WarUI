import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteFeature } from './autocomplete-features.js';

/** Handles ArrowDown: opens the list, loads more or moves down. */
export function handleArrowDownKey(host: AutocompleteHost, event: KeyboardEvent): void {
  if (host.arrowKeysNavigateGridWhenClosed && !host.open) return;
  event.preventDefault();
  if (
    host.open &&
    host.source?.hasMore &&
    host.tracker.index === host.results.length - 1
  ) {
    host.source.loadMore();
    return;
  }
  if (!host.open) {
    host.setOpen(true);
    if (!event.altKey) host.move(1);
  } else host.move(1);
}

/** Handles ArrowUp: opens the list or moves up. */
export function handleArrowUpKey(host: AutocompleteHost, event: KeyboardEvent): void {
  if (host.arrowKeysNavigateGridWhenClosed && !host.open) return;
  event.preventDefault();
  if (!host.open) {
    host.setOpen(true);
    host.move(-1);
  } else host.move(-1);
}

/** Handles Home and End inside the list. */
export function handleHomeEndKey(host: AutocompleteHost, event: KeyboardEvent): void {
  if (
    host.homeEndTarget === 'list' &&
    host.open &&
    host.tracker.index >= 0
  ) {
    event.preventDefault();
    host.tracker.setActiveIndex(
      event.key === 'Home' ? 0 : host.results.length - 1,
    );
    host.revealActive();
    host.requestUpdate();
  }
}

/** Handles Enter: chooses the active option or commits. */
export function handleEnterKey(host: AutocompleteHost, event: KeyboardEvent): void {
  const active = host.tracker.active;
  if (host.open && active) {
    event.preventDefault();
    host.choose(active);
  } else {
    host.model.commit();
    host.setOpen(false);
  }
}

/** Handles Escape: closes the list or clears the input. */
export function handleEscapeKey(host: AutocompleteHost, event: KeyboardEvent): void {
  const result = host.model.escape(host.open);
  if (host.open) {
    event.preventDefault();
    host.setOpen(false);
  } else if (result === 'cleared') event.preventDefault();
}

/** Handles Tab: commits the active option when configured, then closes. */
export function handleTabKey(host: AutocompleteHost): void {
  const active = host.tracker.active;
  const tab =
    host.tabBehavior ?? (host.selectOnTab ? 'commit' : 'discard');
  if (tab === 'commit' && host.open && active && !active.disabled) {
    if (host.multiple) autoCompleteFeature('multi').applyMultiChoose(host, active);
    else host.model.select(host.optionModel.committedOf(active));
  }
  host.setOpen(false);
}

/** Routes a navigation key to its handler. */
export function handleNavigationKey(
  host: AutocompleteHost,
  event: KeyboardEvent,
): void {
  switch (event.key) {
    case 'ArrowDown':
      return handleArrowDownKey(host, event);
    case 'ArrowUp':
      return handleArrowUpKey(host, event);
    case 'Home':
    case 'End':
      return handleHomeEndKey(host, event);
    case 'Enter':
      return handleEnterKey(host, event);
    case 'Escape':
      return handleEscapeKey(host, event);
    case 'Tab':
      return handleTabKey(host);
  }
}
