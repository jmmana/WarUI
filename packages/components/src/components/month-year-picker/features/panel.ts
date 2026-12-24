/** The single-selection calendar: mode switcher, header and period grid. In the first load, so an inline picker draws at once. */
import { html, nothing } from 'lit';
import type { MonthYearPickerHost } from '../month-year-picker-host.js';
import { _renderSwitcher } from '../month-year-picker-render-chrome.js';
import { _renderHeader } from '../month-year-picker-render-header.js';
import { _renderGrid } from '../month-year-picker-render-grid.js';

/** Renders the calendar inside the popup. */
export function renderPanel(host: MonthYearPickerHost) {
  return html`
    ${host.modeSwitcherPosition === 'top' ? _renderSwitcher(host) : nothing}
    ${_renderHeader(host)} ${_renderGrid(host)}
    ${host.modeSwitcherPosition === 'bottom' ? _renderSwitcher(host) : nothing}
  `;
}
