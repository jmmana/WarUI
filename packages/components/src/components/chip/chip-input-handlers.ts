import { formatChipInputText } from './chip-input-model.js';
import {
  applyChipInputText,
  parseChipInputTyped,
  applyChipInputPaste,
  applyChipInputRemove,
  openChipInputEdit,
  closeChipInputEdit,
  updateChipInputOrder,
} from './chip-input-items.js';
import {
  closeChipInputSuggestions,
  syncChipInputSuggestions,
  applyChipInputSuggestion,
} from './chip-input-suggestions.js';
import { getChipInputSeparators } from './chip-input-text.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Handle chip input input. */
export function handleChipInputInput(
  host: WarChipInputHost,
  event: Event,
): void {
  const input = event.target as HTMLInputElement;
  host.notice = '';
  if (host.composing || (event as InputEvent).isComposing) {
    host.draft = input.value;
    return;
  }
  const separators = getChipInputSeparators(host);
  if ([...input.value].some((char) => separators.has(char))) {
    parseChipInputTyped(host, input.value);
    input.value = host.draft;
    return;
  }
  host.draft = input.value;
  void syncChipInputSuggestions(host, input.value);
}

/** Handle the Enter key: pick the active suggestion or add the typed text. */
function handleChipInputEnter(
  host: WarChipInputHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
): void {
  const option = host.options[host.activeIndex];
  if (host.listOpen && option !== undefined) {
    event.preventDefault();
    applyChipInputSuggestion(host, option);
  } else if (formatChipInputText(input.value)) {
    event.preventDefault();
    if (applyChipInputText(host, input.value)) {
      host.draft = '';
      input.value = '';
      closeChipInputSuggestions(host);
    }
  }
}

/** Move the active suggestion with the arrow keys, opening the list when closed. */
function updateChipInputActiveOption(
  host: WarChipInputHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
): void {
  if (!host.suggestions) return;
  event.preventDefault();
  if (!host.listOpen) {
    void syncChipInputSuggestions(host, input.value, true);
    return;
  }
  const count = host.options.length;
  if (!count) return;
  const step = event.key === 'ArrowDown' ? 1 : -1;
  host.activeIndex =
    host.activeIndex < 0
      ? step > 0
        ? 0
        : count - 1
      : (host.activeIndex + step + count) % count;
}

/** Handle chip input keydown. */
export function handleChipInputKeydown(
  host: WarChipInputHost,
  event: KeyboardEvent,
): void {
  if (host.composing || event.isComposing || event.keyCode === 229) return;
  const input = event.target as HTMLInputElement;
  switch (event.key) {
    case 'Enter':
      handleChipInputEnter(host, event, input);
      break;
    case 'ArrowDown':
    case 'ArrowUp':
      updateChipInputActiveOption(host, event, input);
      break;
    case 'Escape':
      if (host.listOpen) {
        event.preventDefault();
        event.stopPropagation();
        closeChipInputSuggestions(host);
      }
      break;
    case 'Backspace': {
      const last = host.items.at(-1);
      if (!input.value && last && !host.locked) {
        event.preventDefault();
        host.chipFor(last.id)?.focus();
      }
      break;
    }
    default:
  }
}

/** Handle chip input paste. */
export function handleChipInputPaste(
  host: WarChipInputHost,
  event: ClipboardEvent,
): void {
  if (!host.splitPaste || host.locked) return;
  const pasted = event.clipboardData?.getData('text') ?? '';
  const separators = getChipInputSeparators(host, ['\n', '\r', '\t']);
  if (![...pasted].some((char) => separators.has(char))) return;
  event.preventDefault();
  applyChipInputPaste(host, pasted);
}

/** Handle chip input remove. */
export function handleChipInputRemove(
  host: WarChipInputHost,
  event: Event,
): void {
  event.stopPropagation();
  applyChipInputRemove(host, host.idOf(event));
}

/** Chip activation is an implementation detail; editing starts on double click, Enter or F2. */
export function handleChipInputClick(
  host: WarChipInputHost,
  event: Event,
): void {
  event.stopPropagation();
}

/** Handle chip input edit keydown. */
export function handleChipInputEditKeydown(
  host: WarChipInputHost,
  event: KeyboardEvent,
): void {
  if (event.isComposing || event.keyCode === 229) return;
  const input = event.target as HTMLInputElement;
  if (event.key === 'Enter') {
    event.preventDefault();
    closeChipInputEdit(host, true, input);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeChipInputEdit(host, false, input);
  }
}

/** Handle chip input chip keydown. */
export function handleChipInputChipKeydown(
  host: WarChipInputHost,
  event: KeyboardEvent,
): void {
  const target = event.target as HTMLElement;
  if (!(target instanceof HTMLElement) || target.localName !== 'war-chip')
    return;
  const id = Number(target.dataset.id);
  if ((event.key === 'F2' || event.key === 'Enter') && host.editable) {
    event.preventDefault();
    openChipInputEdit(host, id);
    return;
  }
  if (!host.reorderable || !event.altKey || host.locked) return;
  const rtl = host.direction === 'rtl';
  let delta = 0;
  if (event.key === 'ArrowLeft') delta = rtl ? 1 : -1;
  else if (event.key === 'ArrowRight') delta = rtl ? -1 : 1;
  else return;
  event.preventDefault();
  const from = host.items.findIndex((item) => item.id === id);
  updateChipInputOrder(host, id, from + delta);
}
