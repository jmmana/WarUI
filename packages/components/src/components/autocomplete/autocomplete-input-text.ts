import type { AutocompleteHost } from './autocomplete-host.js';
import { isBrowserAutofill } from './autocomplete-multi-overflow.js';

/** Handles browser autofill; true when the input event was consumed. */
export function handleBrowserAutofill(
  host: AutocompleteHost,
  event: Event,
  text: string,
): boolean {
  if (isBrowserAutofill(host, event as InputEvent)) {
    host.emit('autofill', { value: text });
    if (host.autofillBehavior === 'ignore') {
      (event.target as HTMLInputElement).value = host.model.inputValue;
      return true;
    }
    if (host.autofillBehavior === 'resolveToOption') {
      const hit = host.optionMatcher
        ? host.optionMatcher(
            text,
            host.optionModel.options.map((o) => o.item),
          )
        : host.optionModel.options.find(
            (o) => o.label.toLowerCase() === text.trim().toLowerCase(),
          )?.item;
      const option = host.optionModel.options.find((o) => o.item === hit);
      if (option) {
        host.choose(option);
        return true;
      }
    }
  }
  return false;
}

/** Splits typed text at token separators; returns the remaining text. */
export function computeSplitTokenSeparators(
  host: AutocompleteHost,
  event: Event,
  textIn: string,
): string {
  let text = textIn;
  if (
    host.multiple &&
    host.freeText &&
    !(event as InputEvent).isComposing &&
    !host.model.isComposing
  ) {
    const isSep = (c: string): boolean =>
      host.tokenSeparatorPattern
        ? new RegExp(host.tokenSeparatorPattern.source).test(c)
        : host.tokenSeparators.includes(c) ||
          host.tokenSeparators.includes(
            (
              { '，': ',', '；': ';', '、': ',', '　': ' ' } as Record<
                string,
                string
              >
            )[c] ?? '\u0000',
          );
    const chars = [...text];
    const last = chars
      .map((c, i) => (isSep(c) ? i : -1))
      .reduce((a, b) => Math.max(a, b), -1);
    if (last >= 0) {
      const head = chars.slice(0, last + 1).join('');
      text = chars.slice(last + 1).join('');
      host.tokenize(head);
      (event.target as HTMLInputElement).value = text;
    }
  }
  return text;
}

/** Recomputes the results now or after the filter delay. */
export function applyScheduleResultsFilter(
  host: AutocompleteHost,
  text: string,
): void {
  if (host.filterDelayMs > 0 && !host.source) {
    clearTimeout(host.queryFilterTimer);
    const latest = text;
    host.isFilterPending = true;
    host.queryFilterTimer = setTimeout(() => {
      host.isFilterPending = false;
      if (host.model.inputValue !== latest) return;
      host.results = host.computeResults();
      host.tracker.update(host.results);
      host.requestUpdate();
    }, host.filterDelayMs);
  } else host.results = host.computeResults();
}
