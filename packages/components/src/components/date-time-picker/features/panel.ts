/**
 * The calendar and time panel of the date-time picker with its popup and sheet
 * overlays. Loaded when the picker opens, is inline, or mounts eagerly.
 */
import { css } from 'lit';
import { OverlayController } from '../../../controllers/overlay/overlay-controller.js';
import { getDateTimePickerHost } from '../date-time-picker-host.js';
import { getEscapeTaken } from '../date-time-picker-escape-owner.js';
import { cellContentStyles } from '../cell-content.js';
import { dateTimePickerPanelStyles } from '../date-time-picker-panel-styles.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

export { renderPanel } from '../date-time-picker-render-panel.js';
export { handleCell } from '../date-time-picker-calendar-cell.js';
export { renderChips } from '../date-time-picker-render-slots.js';
export { handleColumn } from '../date-time-picker-time-render.js';
export { handleTimePanel } from '../date-time-picker-panel-host.js';
export { handleCenterWheel } from '../date-time-picker-wheel.js';

export { handleGridKey } from '../date-time-picker-grid-keyboard.js';
export { handlePickCell, handlePickRangeDay } from '../date-time-picker-cell-picking.js';
export { handleDragStart } from '../date-time-picker-drag-selection.js';

export const styles = css`
  ${dateTimePickerPanelStyles}
  ${cellContentStyles}
`;

/** Creates the popup and sheet overlays of a picker. */
export function createController(element: WarDateTimePicker) {
  const host = getDateTimePickerHost(element);
  const part = (name: string) => () =>
    element.renderRoot.querySelector<HTMLElement>(`[part=${name}]`) ??
    undefined;
  host.popup = new OverlayController(element, host.popupOptions);
  host.sheet = new OverlayController(element, {
    mode: 'modal',
    panel: part('sheet'),
    anchor: part('base'),
    get dismissEscape() {
      return !getEscapeTaken(host);
    },
  });
  return { hostConnected(): void {} };
}
