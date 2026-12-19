/** find: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing, type TemplateResult } from 'lit';

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderFindBar(h: Host) {
  if (!h.findOpen) return nothing;
  const countLabel = h.findQuery
    ? h.findMatches.length > 0
      ? h.t('textAreaFindCount', {
          current: h.findCurrentIndex + 1,
          total: h.findMatches.length,
        })
      : h.t('textAreaFindNoMatches')
    : '';

  return html`<div part="find-bar" class="find-bar" role="search">
    ${renderFindInput(h)}
    ${renderFindCount(countLabel)}
    ${renderFindButtons(h)}
    ${renderReplaceInput(h)}
    <button
      type="button"
      class="tool-btn"
      aria-label=${h.t('textAreaFindClose')}
      @click=${() => h.closeFind()}
    >
      ×
    </button>
  </div>`;
}

/** Render the find input section. */
function renderFindInput(h: Host): TemplateResult<1> {
  return html`<input
      type="search"
      part="find-input"
      class="find-input"
      .value=${h.findQuery}
      placeholder=${h.t('textAreaFindPlaceholder')}
      aria-label=${h.t('textAreaFindPlaceholder')}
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
    />`;
}


/** Render the find buttons section. */
function renderFindButtons(h: Host): TemplateResult<1> {
  return html`<button
      type="button"
      part="find-prev"
      class="tool-btn"
      aria-label=${h.t('textAreaFindPrevious')}
      ?disabled=${h.findMatches.length === 0}
      @click=${() => h.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="find-next"
      class="tool-btn"
      aria-label=${h.t('textAreaFindNext')}
      ?disabled=${h.findMatches.length === 0}
      @click=${() => h.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      class="tool-btn"
      aria-label=${h.t('textAreaFindCaseSensitive')}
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
      aria-label=${h.t('textAreaFindWholeWord')}
      aria-pressed=${h.findWholeWord ? 'true' : 'false'}
      @click=${() => {
        h.findWholeWord = !h.findWholeWord;
        h.refreshFindMatches(true);
      }}
    >
      \\b
    </button>`;
}


/** Render the find count section. */
function renderFindCount(countLabel: any): TemplateResult<1> | typeof nothing {
  return countLabel
      ? html`<span part="find-count" class="find-count" aria-live="polite"
          >${countLabel}</span
        >`
      : nothing;
}


/** Render the replace input section. */
function renderReplaceInput(h: Host): TemplateResult<1> | typeof nothing {
  return !h.readOnly
      ? html`<input
            type="text"
            part="replace-input"
            class="find-input"
            .value=${h.findReplaceText}
            placeholder=${h.t('textAreaReplacePlaceholder')}
            aria-label=${h.t('textAreaReplacePlaceholder')}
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
            ${h.t('textAreaReplaceOne')}
          </button>
          <button
            type="button"
            part="replace-all"
            class="tool-btn"
            ?disabled=${h.disabled || h.findMatches.length === 0}
            @click=${() => h.replaceAll()}
          >
            ${h.t('textAreaReplaceAll')}
          </button>`
      : nothing;
}

