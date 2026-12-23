/**
 * Diagram interactive search find bar and match highlight rings.
 * Roadmap IDs: DIAG-A20-F01, DIAG-A20-F02, DIAG-A20-F03, DIAG-A20-F04, DIAG-A20-F05.
 */
import { css, html, nothing, svg } from 'lit';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { getDiagramHost, type DiagramHost } from '../diagram-host.js';
import { applyStepMatch } from '../diagram-find.js';
import type { WarDiagram } from '../war-diagram.js';
import type { DiagramInternals } from './internals.js';

/** Styles of the find bar, adopted when the feature loads. */
export const styles = css`
      .find-bar {
        position: absolute;
        inset-block-start: 8px;
        inset-inline-end: 8px;
        z-index: 3;
        display: flex;
        gap: 6px;
        align-items: center;
        padding: 6px 8px;
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        font: 13px var(--war-diagram-font-family);
      }
`;

const internal = (host: WarDiagram) => host as unknown as DiagramInternals;

/** Renders the highlight rings around the nodes that match the search. */
function renderFindOverlay(self: DiagramInternals) {
  if (!self.findIds.length) return nothing;
  const active = self.findIds[self.findIndex];
  return self.findIds.map((id) => {
    const n: DiagramNode | undefined = self.model.getNode(id);
    if (!n) return nothing;
    return svg`<rect class=${`find-ring${id === active ? ' active' : ''}`} x=${n.x - 3} y=${n.y - 3} width=${n.width + 6} height=${n.height + 6} aria-hidden="true"></rect>`;
  });
}

/** Renders the find bar buttons: previous, next and close. */
function renderFindButtons(self: DiagramInternals, total: number, wrap: boolean) {
  return html`
    <button
      type="button"
      class="find-prev"
      aria-label=${self.extras.t('find.previous')}
      ?disabled=${!total || (!wrap && self.findIndex <= 0)}
      @click=${() => self.findPrevious()}
    >
      &uarr;
    </button>
    <button
      type="button"
      class="find-next"
      aria-label=${self.extras.t('find.next')}
      ?disabled=${!total || (!wrap && self.findIndex >= total - 1)}
      @click=${() => self.findNext()}
    >
      &darr;
    </button>
    <button
      type="button"
      class="find-close"
      aria-label=${self.extras.t('find.close')}
      @click=${() => self.closeFind()}
    >
      &times;
    </button>
  </div>
  `;
}

/** Searches 150 ms after the last character typed in the find box. */
function handleFindInput(host: DiagramHost, event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  clearTimeout(host.findTimer);
  host.findTimer = setTimeout(() => host.find(value), 150);
}

/** Escape closes the find bar; Enter searches or steps through the matches. */
function handleFindKeyDown(host: DiagramHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(host.findTimer);
    host.closeFind();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(host.findTimer);
    const input = event.target as HTMLInputElement;
    if (input.value !== host.findQuery) host.find(input.value);
    else applyStepMatch(host, event.shiftKey ? -1 : 1);
  }
}

/** Renders the find bar with its input, count and buttons. */
function renderFindBar(host: WarDiagram, self: DiagramInternals) {
  const total = self.findIds.length;
  const wrap = host.searchWrapAround;
  return html`<div class="find-bar" role="search">
    <label class="find-label"
      >${self.extras.t('find.label')}
      <input
        class="find-input"
        type="search"
        .value=${self.findQuery}
        @input=${(e: Event) => handleFindInput(getDiagramHost(host), e)}
        @keydown=${(e: KeyboardEvent) => handleFindKeyDown(getDiagramHost(host), e)}
      />
    </label>
    <span class="find-count" aria-live="polite"
      >${
        total
          ? self.extras.t('find.count', { index: self.findIndex + 1, total })
          : self.findQuery
            ? self.extras.t('find.count', { index: 0, total: 0 })
            : ''
      }</span
    >
    ${renderFindButtons(self, total, wrap)}
  </div>`;
}

export function render(host: WarDiagram, slot?: string) {
  const self = internal(host);
  if (slot === 'overlay') return renderFindOverlay(self);
  if (!host.searchEnabled || !self.findOpen) return nothing;
  return renderFindBar(host, self);
}
