import { pickerParts } from './plugins.js';
import {
  TimePanelController,
  type TimePanelHost,
} from './time-panel-controller.js';
import { timePanelStyles } from './time-panel-styles.js';

/** Installs the clock, stepper and column keyboard navigation of the time panel. */
export function registerWarDateTimePickerTimePanel(): void {
  pickerParts.timePanel = ((host: TimePanelHost) =>
    new TimePanelController(host));
  pickerParts.timePanelStyles = timePanelStyles;
}

registerWarDateTimePickerTimePanel();
