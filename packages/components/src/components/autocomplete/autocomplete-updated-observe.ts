import { autoCompleteCompletionText } from './autocomplete-completion.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteFeature, hasAutoCompleteFeature } from './autocomplete-features.js';
import { getEffectiveAutofill } from './autocomplete-multi-overflow.js';

/** Measures the tags and observes the width for auto overflow. */
export function applyObserveTagOverflow(host: AutocompleteHost): void {
  if (host.multiple && host.tagOverflow === 'auto') {
    if (hasAutoCompleteFeature('tags')) autoCompleteFeature('tags').measureTags(host);
    const base = host.shadowRoot?.querySelector<HTMLElement>('[part=base]');
    if (base && !host.resizeObs && typeof ResizeObserver !== 'undefined') {
      host.resizeObs = new ResizeObserver(() => {
        const w = base.clientWidth;
        if (w === host.autoWidth) return;
        host.autoWidth = w;
        host.autoCount = -1;
        host.requestUpdate();
      });
      host.resizeObs.observe(base);
    }
  }
}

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
