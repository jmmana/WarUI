import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';

/** One choice of a time column. */
export interface TimeColumnOption {
  label: string;
  selected: boolean;
  disabled: boolean;
  /** Markup after the label, such as why the choice is disabled. */
  reason: unknown;
  pick: () => void;
}

/** A column of hours, minutes, seconds or day periods, as the date and time pickers draw it. */
export function renderTimeColumn(
  label: string,
  options: readonly TimeColumnOption[],
  isRoving = false,
): TemplateResult {
  const current = options.findIndex((item) => item.selected && !item.disabled);
  const stop = current >= 0 ? current : options.findIndex((item) => !item.disabled);
  return html`<div role="listbox" class="column" aria-label=${label}>
    ${options.map(
      (item, index) =>
        html`<button
          type="button"
          role="option"
          tabindex=${live(isRoving ? (index === stop ? '0' : '-1') : nothing)}
          aria-selected=${item.selected ? 'true' : 'false'}
          ?data-selected=${item.selected}
          ?disabled=${item.disabled}
          aria-disabled=${item.disabled ? 'true' : nothing}
          @click=${item.pick}
        >
          ${item.label}${item.reason}
        </button>`,
    )}
  </div>`;
}
