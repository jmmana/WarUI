/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { buildIndex, LATIN_ALPHABET } from '../grouping.js';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function render(host: Host) {
  if (!host.indexBar || !host.groupTree.length) return nothing;
  const entries = buildIndex(host.groupTree, {
    locale: host.groupLocale,
    alphabet:
      host.indexAlphabet ??
      (host.groupTree.length > 0 ? undefined : LATIN_ALPHABET),
  });
  return html`<nav class="index-bar" aria-label="Index">
    ${entries.map(
      (entry: Row) =>
        html`<button
          type="button"
          class="index-letter"
          ?disabled=${entry.disabled}
          aria-label=${`Jump to ${entry.letter}`}
          @click=${() => host.jumpToLetter(entry.letter)}
        >
          ${entry.letter}
        </button>`,
    )}
  </nav>`;
}
