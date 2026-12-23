/** Number format, decimals, currency, borders and alignment of the selection. */
import { html } from 'lit';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';
import { applyStyle } from '../spreadsheet-actions.js';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

const formats = [
  'general',
  'number',
  'currency',
  'percent',
  'date',
  'text',
] as const;
const sides = [
  ['t', 'borderTop'],
  ['r', 'borderRight'],
  ['b', 'borderBottom'],
  ['l', 'borderLeft'],
] as const;

function getText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

function apply(ui: SpreadsheetUi, form: HTMLFormElement): void {
  const data = new FormData(form);
  const format = data.get('format') as WarCellStyle['format'];
  const decimals = getText(data, 'decimals');
  const currency = getText(data, 'currency').trim().toUpperCase();
  const border = sides.map(([side]) => (data.has(side) ? side : '')).join('');
  applyStyle(ui, {
    format: format === 'general' ? undefined : format,
    decimals:
      decimals === '' ? undefined : Math.min(Math.max(Number(decimals), 0), 10),
    currency: /^[A-Z]{3}$/.test(currency) ? currency : undefined,
    border: border || undefined,
  });
  ui.closeTool();
}

function renderBorderFields(ui: SpreadsheetUi, s: WarCellStyle) {
  return html`<fieldset>
    <legend>${ui.text('borders')}</legend>
    ${sides.map(
      ([side, key]) =>
        html`<label
          ><input
            type="checkbox"
            name=${side}
            ?checked=${s.border?.includes(side)}
          />
          ${ui.text(key)}</label
        >`,
    )}
  </fieldset>`;
}

/** Renders the dialog of number formats, colours and borders. */
export function renderFormatPanel(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const s = ui.session.sheet.cells.get(cellKey(row, column))?.s ?? {};
  const t = (key: string) => ui.text(key);
  return html`<form
    @submit=${(e: Event) => {
      e.preventDefault();
      apply(ui, e.target as HTMLFormElement);
    }}
  >
    <label
      >${t('numberFormat')}
      <select name="format" class="focus-me">
        ${formats.map((f) => html`<option value=${f} ?selected=${f === (s.format ?? 'general')}>${t(`format_${f}`)}</option>`)}
      </select>
    </label>
    <label
      >${t('decimals')}
      <input
        type="number"
        name="decimals"
        min="0"
        max="10"
        .value=${String(s.decimals ?? '')}
      />
    </label>
    <label
      >${t('currencyCode')}
      <input
        type="text"
        name="currency"
        maxlength="3"
        .value=${s.currency ?? ''}
        placeholder=${ui.session.format.currency}
      />
    </label>
    ${renderBorderFields(ui, s)}
    <button type="submit">${t('apply')}</button>
  </form>`;
}
