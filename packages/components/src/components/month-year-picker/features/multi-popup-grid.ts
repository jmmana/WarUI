/** MonthYearPicker multi popup: the multi-select grid and its cells. */
import { html, nothing } from 'lit';
import { SHORT_MONTH_NAMES } from '../month-year-picker-model.js';
import {
  multiItemKey,
  type WarMonthYearPickerMultiValueItem,
} from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal } from './multi-host.js';
import type { PopupState } from './multi-popup-state.js';

/** Render one multi-select grid cell. */
function renderMultiCell(
  host: WarMonthYearPicker,
  state: PopupState,
  item: WarMonthYearPickerMultiValueItem,
  idx: number,
) {
  const self = internal(host);
  const key = multiItemKey(item, host.granularity);
  const selected = state.selectedKeys.has(key);
  const dateDisabled = self._isMultiItemDateDisabled(item);
  const locked = state.lockedKeys.has(key);
  const limitDisabled = !selected && !dateDisabled && state.atMaxBlock;
  const label = state.isYear
    ? String(item.year)
    : (SHORT_MONTH_NAMES[(item.month ?? 1) - 1] ?? '');
  return html`
    <button
      type="button"
      class="myp-cell"
      part="cell"
      role="gridcell"
      tabindex=${idx === self._multiFocusedIdx ? '0' : '-1'}
      data-multi-key=${key}
      data-limit-disabled=${limitDisabled ? 'true' : 'false'}
      data-locked=${locked ? 'true' : 'false'}
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${dateDisabled || limitDisabled ? 'true' : 'false'}
      @click=${(e: MouseEvent) => self._handleMultiCellClick(item, e)}
    >
      <span class="myp-cell-label">${label}</span>
      ${selected ? html`<span class="myp-cell-check" aria-hidden="true">✓</span>` : nothing}
    </button>
  `;
}

/** Render the multi-select grid. */
export function renderMultiGrid(host: WarMonthYearPicker, state: PopupState) {
  const self = internal(host);
  const cols = state.isYear ? 4 : self._gridColumns();
  return html`
    <div
      class="myp-grid"
      part="grid"
      role="grid"
      aria-multiselectable="true"
      data-cols=${String(cols)}
      @keydown=${(e: KeyboardEvent) => self._handleMultiGridKeyDown(e)}
    >
      ${state.items.map((item, idx) => renderMultiCell(host, state, item, idx))}
    </div>
  `;
}
