import { html, nothing } from 'lit';
import { handleKeydown, handleCodeClick, handleCodeOver, applyOccurrenceHighlight } from './code-view-events.js';
import { handleScroll } from './code-view-virtual.js';
import { handleGutterClick } from './code-view-copy.js';
import { applyPathTracking } from './code-view-navigation.js';
import { repeat } from 'lit/directives/repeat.js';
import { renderLine } from './code-view-lines.js';
import { formatCodeView } from './code-view-messages.js';
import { type ViewScope } from './code-view-template-state.js';

/** Renders the scrolling code area. */
export function renderCodeScroller(scope: ViewScope) {
  const { host, region } = scope;
  return html`<div
      class="scroller"
      part="scroller"
      id="scroller"
      data-diff-layout=${host.diffRows ? host.diffLayout : nothing}
      role=${host.inline ? nothing : 'region'}
      aria-label=${host.inline ? nothing : region}
      tabindex=${host.inline ? nothing : '0'}
      @keydown=${(e: KeyboardEvent) => handleKeydown(host, e)}
      @scroll=${(e: Event) => handleScroll(host, e)}
    >
      <div
        class="code"
        part="code"
        dir="ltr"
        role=${host.reading === 'lines' ? 'list' : nothing}
        data-layout=${host.diffRows ? host.diffLayout : nothing}
        data-ws=${host.showWhitespace ? '' : nothing}
        data-line-select=${host.lineSelect ? '' : nothing}
        @click=${(e: Event) => {
          handleGutterClick(host, e as MouseEvent);
          handleCodeClick(host, e);
        }}
        @mouseover=${(e: Event) => {
          handleCodeOver(host, e);
          applyPathTracking(host, e);
        }}
        @focusin=${(e: Event) => {
          handleCodeOver(host, e);
          applyPathTracking(host, e);
        }}
        @mouseleave=${() => host.occurrenceHighlight && applyOccurrenceHighlight(host, null)}
      >
        ${renderCodeLines(scope)}
      </div>
    </div>`;
}

/** Renders the code lines, or the empty state. */
export function renderCodeLines(scope: ViewScope) {
  const { blank, host, m, virtual, items } = scope;
  return blank
            ? html`<div class="empty" part="placeholder" role="status">
                ${host.placeholder || m.emptyCode}
              </div>`
            : html`${virtual ? html`<div class="vtop" aria-hidden="true"></div>` : nothing}${repeat(
                items,
                (it) => ('line' in it ? it.line : `gap${it.gap.start}`),
                (it) =>
                  'line' in it
                    ? renderLine(host, it.line)
                    : html`<div class="diff-gap" part="diff-gap">
                        <button
                          type="button"
                          part="button"
                          @click=${() => {
                            host._diffOpen = new Set([
                              ...host._diffOpen,
                              it.gap.start,
                            ]);
                          }}
                        >
                          ${formatCodeView(m.showUnchanged, {
                            n: it.gap.end - it.gap.start,
                          })}
                        </button>
                      </div>`,
              )}${virtual ? html`<div class="vbottom" aria-hidden="true"></div>` : nothing}`;
}
