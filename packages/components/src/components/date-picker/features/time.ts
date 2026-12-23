/** The time and date-time modes, loaded when `mode` asks for them. */
import { TimeFieldController } from '../time-field-controller.js';
import type { WarDatePicker } from '../war-date-picker.js';

export { timeFieldStyles as styles } from '../time-styles.js';

/** Creates the time behaviour of one picker. */
export function createController(host: WarDatePicker): TimeFieldController {
  return new TimeFieldController(host);
}
