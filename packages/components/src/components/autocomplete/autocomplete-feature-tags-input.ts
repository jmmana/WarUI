import { autoCompleteTokenize } from './autocomplete-entry.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { measureTags } from './autocomplete-feature-tags-layout.js';

/** Splits typed text at token separators; returns the remaining text. */
export function computeSplitTokenSeparators(
  host: AutocompleteHost,
  event: Event,
  textIn: string,
): string {
  let text = textIn;
  if (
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

/** Turns a pasted list into one tag per entry. */
export function handleTokenPaste(host: AutocompleteHost, event: ClipboardEvent): void {
  const text = event.clipboardData?.getData('text') ?? '';
  const seps = host.tokenSeparatorPattern ?? host.tokenSeparators;
  const multi = autoCompleteTokenize(text, seps, { quote: host.quoteChar });
  if (multi.length < 2 && !/[\n\r]/.test(text)) return;
  event.preventDefault();
  const added = host.tokenize(text);
  host.emit('paste-tokens', { text, added });
}

/** Measures the tags and observes the width for auto overflow. */
export function applyObserveTagOverflow(host: AutocompleteHost): void {
  if (host.multiple && host.tagOverflow === 'auto') {
    measureTags(host);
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
