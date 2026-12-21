/**
 * Find: the search bar shown while `_findOpen` is set (`openFind()` or the
 * find button). The find methods stay in the core; this is only the bar.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type * as codeView from '@warlockcode/warui-core/code-view';
import {
  countText,
  formatCodeView,
  type WarCodeViewMessages,
} from '../code-view-messages.js';

/** The members of WarCodeView the find bar reads and writes. */
interface FindHost {
  searchable: boolean;
  _findOpen: boolean;
  _query: string;
  _matchIndex: number;
  locale: string;
  msg: WarCodeViewMessages;
  hits: codeView.SearchMatch[];
  searchErr: 'invalid' | 'slow' | undefined;
  findOpts: codeView.SearchOptions;
  ownerDocument: Document;
  live: { announce(text: string): void };
  updateMarks(): void;
  emitSearchResult(source: string): void;
  applyMatchReveal(): Promise<void>;
  findNext(): void;
  findPrevious(): void;
  closeFind(): void;
}

/** Computes the match-count text shown next to the find input. */
function computeFindLabel(h: FindHost): string {
  const m = h.msg;
  const n = h.hits.length;
  if (!h._query) return '';
  if (h.searchErr === 'invalid') return m.invalidPattern;
  if (h.searchErr === 'slow' && n === 0) return m.searchTooSlow;
  if (n === 0) return m.noMatches;
  return `${formatCodeView(m.matchPosition, { i: h._matchIndex + 1, n })}`;
}

/** Applies a typed query: updates the hits and announces the count. */
function handleFindInput(h: FindHost, e: Event): void {
  const m = h.msg;
  const n = h.hits.length;
  h._query = (e.target as HTMLInputElement).value;
  h._matchIndex = h._query ? 0 : -1;
  h.updateMarks();
  h.emitSearchResult('ui');
  if (h.hits.length) void h.applyMatchReveal();
  h.live.announce(
    h._query
      ? n === 0 && h.hits.length === 0
        ? m.noMatches
        : countText(
            m,
            h.hits.length,
            h.locale || h.ownerDocument.documentElement.lang || 'en',
          )
      : '',
  );
}

/** Renders the three search-option toggle buttons (case, word, regex). */
function renderFindOptions(h: FindHost): TemplateResult[] {
  const m = h.msg;
  return (['caseSensitive', 'wholeWord', 'regex'] as const).map(
    (key) =>
      html`<button
        type="button"
        part="button find-option"
        class="find-option"
        aria-pressed=${String(!!h.findOpts[key])}
        aria-label=${
          key === 'caseSensitive'
            ? m.matchCase
            : key === 'wholeWord'
              ? m.wholeWord
              : m.useRegex
        }
        @click=${() => {
          h.findOpts = { ...h.findOpts, [key]: !h.findOpts[key] };
          h._matchIndex = h._query ? 0 : -1;
          h.updateMarks();
          h.emitSearchResult('ui');
        }}
      >
        ${key === 'caseSensitive' ? 'Aa' : key === 'wholeWord' ? 'ab' : '.*'}
      </button>`,
  );
}

/** Renders the token-category filter select. */
function renderFindCategory(h: FindHost): TemplateResult {
  return html`<select
    class="find-category"
    part="find-category"
    aria-label=${h.msg.categoryFilter}
    @change=${(e: Event) => {
      const v = (e.target as HTMLSelectElement).value;
      h.findOpts = { ...h.findOpts, categories: v ? [v] : [] };
      h._matchIndex = h._query ? 0 : -1;
      h.updateMarks();
      h.emitSearchResult('ui');
    }}
  >
    <option value="">*</option>
    ${['identifier', 'string', 'keyword', 'number', 'comment'].map(
      (c) =>
        html`<option value=${c} ?selected=${h.findOpts.categories?.[0] === c}>
          ${c}
        </option>`,
    )}
  </select>`;
}

/** Renders the find bar of the code view while it is open. */
export function render(host: unknown): TemplateResult | typeof nothing {
  const h = host as FindHost;
  if (!h.searchable || !h._findOpen) return nothing;
  const m = h.msg;
  return html`<div class="find" part="find" role="search">
    <input
      type="search"
      class="find-input"
      part="find-input"
      aria-label=${m.findPlaceholder}
      .value=${h._query}
      @input=${(e: Event) => handleFindInput(h, e)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (e.shiftKey) h.findPrevious();
          else h.findNext();
        }
      }}
    />
    ${renderFindOptions(h)}${renderFindCategory(h)}
    <span class="find-count" part="find-count" aria-hidden="true"
      >${computeFindLabel(h)}</span
    >
    <button
      type="button"
      part="button"
      aria-label=${m.findPrevious}
      @click=${() => h.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="button"
      aria-label=${m.findNext}
      @click=${() => h.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      part="button"
      aria-label=${m.findClose}
      @click=${() => h.closeFind()}
    >
      ×
    </button>
  </div>`;
}
