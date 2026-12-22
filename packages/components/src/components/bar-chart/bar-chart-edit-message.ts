/** Value input and validation message of edit mode; a programmatic change needs it too. */
import { html, nothing } from 'lit';
import type { EditController } from './bar-chart-edit.js';

/** Renders the live message under the chart. */
export function renderEditBelow(c: EditController) {
  return html`${
    c.typing && c.draft
      ? html`<input
          class="value-editor"
          inputmode="decimal"
          aria-label="Value of ${c.draft.category}"
          .value=${String(c.draft.previous)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter')
              void c.type((e.target as HTMLInputElement).value);
            if (e.key === 'Escape') c.cancel();
          }}
        />`
      : nothing
  }
  ${
    c.message
      ? html`<p class="validation" role="alert">${c.message}</p>`
      : nothing
  }`;
}
