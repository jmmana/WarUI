import type { AutoCompleteCompletion } from './autocomplete-completion.js';
import { autoCompleteCompletionText } from './autocomplete-completion.js';
import { getOptionalAutoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { syncPresentation } from './autocomplete-overlay-portal.js';
import { autocompleteSurface } from './autocomplete-surface-loader.js';

/** Places the open list, now or as soon as the code is there. */
export function applyReposition(host: AutocompleteHost): void {
  if (!host.open) return;
  syncPresentation(host);
  const surface = autocompleteSurface.get();
  if (surface) return surface.applyReposition(host);
  void autocompleteSurface.load().then((code) => code?.applyReposition(host));
}

/** Handles handleScrollOrResize callback for WarAutocomplete. */
export function handleScrollOrResize(host: AutocompleteHost, event: Event): void {
  if (!host.open) return;
  const inside =
    event.target instanceof Node && host.shadowRoot?.contains(event.target);
  if (inside) return;
  if (host.scrollBehavior === 'close' && event.type === 'scroll')
    host.setOpen(false);
  else if (host.scrollBehavior === 'reposition' || event.type === 'resize')
    host.reposition();
  else if (host.scrollBehavior === 'block') event.preventDefault();
}

/** Executes getCompletion for WarAutocomplete. */
export function getCompletion(host: AutocompleteHost): AutoCompleteCompletion | undefined {
  return host.pendingCompletion;
}

/** Executes applyAcceptCompletion for WarAutocomplete. */
export function applyAcceptCompletion(host: AutocompleteHost): boolean {
  const c = host.pendingCompletion;
  if (!c) return false;
  host.pendingCompletion = undefined;
  host.typed = true;
  host.model.input(autoCompleteCompletionText(c, host.autofillCase));
  host.requestUpdate();
  return true;
}

/** Executes closeCompletion for WarAutocomplete. */
export function closeCompletion(host: AutocompleteHost): boolean {
  if (!host.pendingCompletion) return false;
  host.pendingCompletion = undefined;
  host.requestUpdate();
  return true;
}

/** Executes setInput for WarAutocomplete. */
export function setInput(host: AutocompleteHost, text: string): void {
  host.typed = true;
  host.pendingCompletion = undefined;
  host.model.input(text);
  host.source?.input(text, false);
  host.requestUpdate();
}

/** Handles handlePaste callback for WarAutocomplete. */
export function handlePaste(host: AutocompleteHost, event: ClipboardEvent): void {
  const plain = event.clipboardData?.getData('text/plain');
  if (
    plain !== undefined &&
    (host.sanitizePaste ||
      host.maxQueryLength !== undefined ||
      /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/.test(
        plain,
      ))
  ) {
    const cleaned = host.computeCleanPaste(plain);
    event.preventDefault();
    if (cleaned === null || !host.input) return;
    const field = host.input;
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    let next = field.value.slice(0, start) + cleaned + field.value.slice(end);
    if (host.maxQueryLength !== undefined)
      next = next.slice(0, host.maxQueryLength);
    field.value = next;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if (!host.multiple || !host.freeText || !host.tokenizeOnPaste) return;
  getOptionalAutoCompleteFeature('tags')?.handleTokenPaste(host, event);
}
