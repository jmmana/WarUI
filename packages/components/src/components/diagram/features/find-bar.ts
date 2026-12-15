/**
 * Diagram interactive search find bar and match highlight rings.
 * Roadmap IDs: DIAG-A20-F01, DIAG-A20-F02, DIAG-A20-F03, DIAG-A20-F04, DIAG-A20-F05.
 */
import { html, nothing, svg } from 'lit';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { WarDiagram } from '../war-diagram.js';
import type { DiagramInternals } from './internals.js';

const internal = (host: WarDiagram) => host as unknown as DiagramInternals;

export function render(host: WarDiagram, slot?: string) {
  const self = internal(host);
  if (slot === 'overlay') {
    if (!self.findIds.length) return nothing;
    const active = self.findIds[self.findIndex];
    return self.findIds.map((id) => {
      const n: DiagramNode | undefined = self.model.getNode(id);
      if (!n) return nothing;
      return svg`<rect class=${`find-ring${id === active ? ' active' : ''}`} x=${n.x - 3} y=${n.y - 3} width=${n.width + 6} height=${n.height + 6} aria-hidden="true"></rect>`;
    });
  }
  if (!host.searchEnabled || !self.findOpen) return nothing;
  const total = self.findIds.length;
  const wrap = host.searchWrapAround;
  return html`<div class="find-bar" role="search">
    <label class="find-label"
      >${self.extras.t('find.label')}
      <input
        class="find-input"
        type="search"
        .value=${self.findQuery}
        @input=${(e: Event) => self.onFindInput(e)}
        @keydown=${(e: KeyboardEvent) => self.onFindKeyDown(e)}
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
  </div>`;
}
