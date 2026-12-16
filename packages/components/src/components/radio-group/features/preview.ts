/** The preview of the chosen option and the one-line summary. */
import { css, html, nothing } from 'lit';
import type { WarRadioGroup } from '../war-radio-group.js';
import type { RadioGroupInternals } from './internals.js';

export const styles = css`
  .state {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-xs);
  }
`;

export function render(host: WarRadioGroup) {
  const h = host as unknown as RadioGroupInternals;
  const selected = h.selected;
  const preview = selected?.preview;
  return html`
    ${h.preview
      ? html`<div class="state" part="preview" aria-live="polite">
          ${selected && h.previewTemplate
            ? h.previewTemplate(selected)
            : (preview ?? h.labelOf(selected))}
        </div>`
      : nothing}
    ${h.summary || h.summaryTemplate
      ? html`<output part="summary" id="summary"
          >${h.summaryTemplate
            ? h.summaryTemplate(selected)
            : selected
              ? h.text('selected', { label: h.labelOf(selected) })
              : ''}</output
        >`
      : nothing}
  `;
}
