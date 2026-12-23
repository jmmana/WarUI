import { autoCompleteCompletionText } from './autocomplete-completion.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getEffectiveAutofill } from './autocomplete-multi-overflow.js';

/** Writes the inline completion into the input. */
export function applyInlineCompletion(host: AutocompleteHost): void {
  const done = host.pendingCompletion;
  if (done && getEffectiveAutofill(host) === 'inline' && host.input) {
    const full = autoCompleteCompletionText(done, host.autofillCase);
    host.input.value = full;
    host.input.setSelectionRange(done.typed.length, full.length);
  }
}

/** Emits highlight-change when the active option changed. */
export function emitHighlightChange(host: AutocompleteHost): void {
  const hl = host.tracker.active ? host.tracker.active.id : '';
  if (hl !== host.lastHighlight) {
    host.lastHighlight = hl;
    host.emit('highlight-change', {
      option: host.tracker.active?.item,
      index: host.tracker.index,
    });
  }
}
