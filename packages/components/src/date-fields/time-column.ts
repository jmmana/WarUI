import { html, type TemplateResult } from 'lit';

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
): TemplateResult {
  return html`<div role="listbox" class="column" aria-label=${label}>
    ${options.map(
      (item) =>
        html`<button
          type="button"
          role="option"
          aria-selected=${item.selected ? 'true' : 'false'}
          ?data-selected=${item.selected}
          ?disabled=${item.disabled}
          @click=${item.pick}
        >
          ${item.label}${item.reason}
        </button>`,
    )}
  </div>`;
}
