/** The value list that filters the active column. */
import { html } from 'lit';
import { getFilterState, setFilter } from './sort-filter.js';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

function apply(ui: SpreadsheetUi, form: HTMLFormElement): void {
  const { filter, column } = getFilterState(ui);
  const boxes = [
    ...form.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
  ];
  const columns = { ...filter.columns };
  if (boxes.every((box) => box.checked)) delete columns[column];
  else columns[column] = boxes.filter((b) => b.checked).map((b) => b.value);
  setFilter(ui, { range: filter.range, columns });
  ui.closeTool();
}

/** Renders the sort and filter menu of one column. */
export function renderFilterMenu(ui: SpreadsheetUi) {
  const { values, accepted, column } = getFilterState(ui);
  const t = (key: string) => ui.text(key);
  return html`<form
    @submit=${(e: Event) => {
      e.preventDefault();
      apply(ui, e.target as HTMLFormElement);
    }}
  >
    <fieldset>
      <legend>${t('column')} ${column}</legend>
      ${values.slice(0, 1000).map(
        (value, i) =>
          html`<label>
            <input
              type="checkbox"
              class=${i ? '' : 'focus-me'}
              value=${value}
              .checked=${accepted.has(value)}
            />
            ${value || t('blank')}
          </label>`,
      )}
    </fieldset>
    <button type="submit">${t('apply')}</button>
    <button
      type="button"
      @click=${() => {
        setFilter(ui, undefined);
        ui.closeTool();
      }}
    >
      ${t('clearFilter')}
    </button>
  </form>`;
}
