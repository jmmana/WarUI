/** The spin buttons and the list of times, loaded on the first opening. */
import { css, type TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import { popupStyles } from '../../../date-fields/popup-styles.js';
import { TimePopup } from '../time-popup.js';
import { timeStyles } from '../time-styles.js';
import type { WarTimePicker } from '../war-time-picker.js';

export const styles = css`
  ${popupStyles}${timeStyles}
`;

/** Creates the dialog behaviour of one picker. */
export function createController(host: WarTimePicker): TimePopup {
  return new TimePopup(host);
}

/** Renders the dialog of the picker. */
export function render(host: WarTimePicker): TemplateResult | undefined {
  return getFeatureController<TimePopup>(host, 'popup')?.render();
}
