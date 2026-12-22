import { create } from './multi-select-creation.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { labelOf } from './multi-select-accessibility.js';
import { setOpen } from './multi-select-open-state.js';

/** Handles the keys that have no bound action: comma, backspace, tab and type-ahead. */
export function handleTypedKey(
  host: MultiSelectHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
): void {
  switch (event.key) {
    case ',':
      createOnCommaKey(host, event);
      break;
    case 'Backspace':
      closeLastOnBackspace(host, event, input);
      break;
    case 'Tab': {
      handleCommitOnTabKey(host);
      break;
    }
    default:
      handleTypeAheadOnKey(host, event);
  }
}

/** Creates a value from the typed text on the comma key. */
export function createOnCommaKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (host.allowCreate && host.query.trim() !== '') {
    event.preventDefault();
    create(host, host.query);
  }
}

/** Removes the last chip when backspace hits an empty input. */
export function closeLastOnBackspace(host: MultiSelectHost, event: KeyboardEvent, input: HTMLInputElement) {
  if (input.value === '' && host.model.size > 0) {
    const last = host.model.values[host.model.size - 1];
    if (host.model.deselect(last, 'backspace') && host.backspaceEdit) {
      event.preventDefault();
      host.setFilter(labelOf(host, last));
    }
  }
}

/** Commits the active option or created text when tab leaves. */
export function handleCommitOnTabKey(host: MultiSelectHost) {
  const active = host.tracker.active;
  if (host.open && host.tabCommit === 'select' && active) {
    if (!host.model.has(host.optionModel.committedOf(active)))
      host.toggle(active);
  } else if (
    host.tabCommit === 'create' &&
    host.allowCreate &&
    host.query.trim() !== ''
  )
    create(host, host.query);
  setOpen(host, false);
}

/** Jumps to the option matching typed characters. */
export function handleTypeAheadOnKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (
    !host.filterable &&
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    event.key !== ' '
  ) {
    host.typeBuffer.ms = host.typeAheadDelay;
    if (!host.open) setOpen(host, true);
    host.typeAhead(event.key);
  }
}
