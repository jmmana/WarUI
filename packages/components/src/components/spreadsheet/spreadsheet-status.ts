/** The status bar: the last message and the figures of the selection. */
import { html, nothing } from 'lit';
import { plainNumber } from '@warlockcode/warui-core/spreadsheet/format';
import { computeSelectionStatistics } from './spreadsheet-statistics.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Renders the status line with the figures of the selection. */
export function renderStatus(ui: SpreadsheetUi) {
  const { count, numbers, sum } = computeSelectionStatistics(ui.session);
  const { locale } = ui.session.format;
  const t = (key: string) => ui.text(key);
  return html`<div class="status" part="status">
    <span class="message" role="status">${ui.message || nothing}</span>
    ${
      count > 1
        ? html`<span>${t('count')}: ${count}</span> ${
              numbers
                ? html`<span>${t('sum')}: ${plainNumber(sum, locale)}</span>
                    <span
                      >${t('average')}:
                      ${plainNumber(sum / numbers, locale)}</span
                    >`
                : nothing
            }`
        : nothing
    }
  </div>`;
}

/** Renders an empty bar as high as the one that will replace it. */
export function renderPlaceholder(name: 'toolbar' | 'bar' | 'tabs') {
  return html`<div class=${name} aria-hidden="true">
    <button type="button" tabindex="-1" disabled style="visibility: hidden">
      &nbsp;
    </button>
  </div>`;
}
