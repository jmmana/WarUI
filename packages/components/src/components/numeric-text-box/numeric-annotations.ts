import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { styleMap } from 'lit/directives/style-map.js';
import { editText } from './numeric-format.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import type { WarNumericTextBox } from './war-numeric-text-box.js';

/** Renders caption, empty-content slot, range bar feature, converted value, and suggestions datalist. */
export function renderNumericAccessories(host: NumericTextBoxHost, caption: string) {
  return html`
    ${
      caption
        ? html`<div part="caption" class="caption">
            <slot name="caption">${caption}</slot>
          </div>`
        : nothing
    }
    ${
      host.value === null && !host.focused && host.draft === null
        ? html`<div part="empty" class="empty">
            <slot name="empty">${host.emptyContent}</slot>
          </div>`
        : nothing
    }
    ${host.isRangeBar() ? host.renderFeature('range') : nothing}
    ${
      host.convertTo && host.convertedValue !== null
        ? html`<div part="converted" class="converted">
            &asymp; ${host.convertedText()}
          </div>`
        : nothing
    }
    ${
      host.hasSuggestions()
        ? html`<datalist id="suggestions">
            ${host.suggestionList().map(
              (n) =>
                html`<option value=${host.editText(n)}>
                  ${host.display(n)}
                </option>`,
            )}
          </datalist>`
        : nothing
    }
  `;
}

/** Renders validation/hint note and tooltip overlays below the numeric field. */
export function renderNumericNotes(host: NumericTextBoxHost, message: string, note: string, noteKind: string) {
  return html`
    ${
      note || host.description
        ? html`<div
            id="description"
            part="description"
            class="note ${noteKind}"
            role=${message ? 'alert' : 'note'}
          >
            ${note || host.description}
          </div>`
        : nothing
    }
    ${
      host.tooltip || host.querySelector('[slot="tooltip"]')
        ? html`<div
            id="tip"
            part="tooltip"
            class="tip"
            role="tooltip"
            ?hidden=${!(host.hovered || (host.focused && host.showOnFocus))}
          >
            <slot name="tooltip">${host.tooltip}</slot>
          </div>`
        : nothing
    }
  `;
}
