/** find: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderFindBar(h: Host) {
  if (!h.findOpen) return nothing;
  const countLabel = h.findQuery
    ? h.findMatches.length > 0
      ? h.getMessage('textAreaFindCount', {
          current: h.findCurrentIndex + 1,
          total: h.findMatches.length,
        })
      : h.getMessage('textAreaFindNoMatches')
    : '';

  return html`<div part="find-bar" class="find-bar" role="search">
    <input
      type="search"
      part="find-input"
      class="find-input"
      .value=${h.findQuery}
      placeholder=${h.getMessage('textAreaFindPlaceholder')}
      aria-label=${h.getMessage('textAreaFindPlaceholder')}
      @input=${(e: Event) => {
        h.find((e.target as HTMLInputElement).value);
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (e.shiftKey) h.findPrevious();
          else h.findNext();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          h.closeFind();
        }
      }}
    />
    ${countLabel
      ? html`<span part="find-count" class="find-count" aria-live="polite"
          >${countLabel}</span
        >`
      : nothing}
    <button
      type="button"
      part="find-prev"
      class="tool-btn"
      aria-label=${h.getMessage('textAreaFindPrevious')}
      ?disabled=${h.findMatches.length === 0}
      @click=${() => h.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="find-next"
      class="tool-btn"
      aria-label=${h.getMessage('textAreaFindNext')}
      ?disabled=${h.findMatches.length === 0}
      @click=${() => h.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${h.getMessage('textAreaFindCaseSensitive')}
      aria-pressed=${h.findCaseSensitive ? 'true' : 'false'}
      @click=${() => {
        h.findCaseSensitive = !h.findCaseSensitive;
        h.refreshFindMatches(true);
      }}
    >
      Aa
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${h.getMessage('textAreaFindWholeWord')}
      aria-pressed=${h.findWholeWord ? 'true' : 'false'}
      @click=${() => {
        h.findWholeWord = !h.findWholeWord;
        h.refreshFindMatches(true);
      }}
    >
      \\b
    </button>
    ${!h.readOnly
      ? html`<input
            type="text"
            part="replace-input"
            class="find-input"
            .value=${h.findReplaceText}
            placeholder=${h.getMessage('textAreaReplacePlaceholder')}
            aria-label=${h.getMessage('textAreaReplacePlaceholder')}
            @input=${(e: Event) => {
              h.findReplaceText = (e.target as HTMLInputElement).value;
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                h.closeFind();
              }
            }}
          />
          <button
            type="button"
            part="replace-one"
            class="tool-btn"
            ?disabled=${h.disabled || h.findMatches.length === 0}
            @click=${() => h.replaceNext()}
          >
            ${h.getMessage('textAreaReplaceOne')}
          </button>
          <button
            type="button"
            part="replace-all"
            class="tool-btn"
            ?disabled=${h.disabled || h.findMatches.length === 0}
            @click=${() => h.replaceAll()}
          >
            ${h.getMessage('textAreaReplaceAll')}
          </button>`
      : nothing}
    <button
      type="button"
      class="tool-btn"
      aria-label=${h.getMessage('textAreaFindClose')}
      @click=${() => h.closeFind()}
    >
      ×
    </button>
  </div>`;
}
