import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { _gridColumns } from './month-year-picker-cell-focus.js';
import { _visibleMultiItems } from './month-year-picker-multi-selection-api.js';
import { _handleMultiCellClick } from './month-year-picker-multi-cell-actions.js';

/** Executes _handleMultiGridKeyDown for WarMonthYearPicker. */
export function _handleMultiGridKeyDown(
  host: MonthYearPickerHost,
  event: KeyboardEvent,
): void {
  const items = _visibleMultiItems(host);
  const count = items.length;
  if (count === 0) return;
  const cols = host.granularity === 'year' ? 4 : _gridColumns(host);

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
    event.preventDefault();
    host.selectAll();
    return;
  }

  switch (event.key) {
    case 'ArrowRight':
      event.preventDefault();
      host._multiFocusedIdx = (host._multiFocusedIdx + 1) % count;
      break;
    case 'ArrowLeft':
      event.preventDefault();
      host._multiFocusedIdx = (host._multiFocusedIdx - 1 + count) % count;
      break;
    case 'ArrowDown':
      event.preventDefault();
      host._multiFocusedIdx = (host._multiFocusedIdx + cols) % count;
      break;
    case 'ArrowUp':
      event.preventDefault();
      host._multiFocusedIdx = (host._multiFocusedIdx - cols + count) % count;
      break;
    case 'Enter':
    case ' ': {
      event.preventDefault();
      const target = items[host._multiFocusedIdx];
      if (target) _handleMultiCellClick(host, target);
      break;
    }
    case 'Escape':
      event.preventDefault();
      host.hide('escape');
      break;
    default:
      break;
  }
}
/** Executes _renderMultiControl for WarMonthYearPicker. */
export function _renderMultiControl(host: MonthYearPickerHost) {
  return host.renderFeature('multi', 'control');
}
/** Executes _renderMultiPopup for WarMonthYearPicker. */
export function _renderMultiPopup(host: MonthYearPickerHost) {
  return host.renderFeature('multi');
}
