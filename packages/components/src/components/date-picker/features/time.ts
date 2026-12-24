/** The time and date-time modes, loaded when `mode` asks for them. */
import { en } from '@warlockcode/warui-core/i18n/messages/date-picker-time';
import { registerMessages } from '../../../base/messages.js';
import type { TimeFieldController } from '../time-field-controller.js';
import { RangeTimeController } from '../time-range-controller.js';
import type { WarDatePicker } from '../war-date-picker.js';

registerMessages('date-picker-time', 'en', en);

export { timeFieldStyles as styles } from '../time-styles.js';

/** Creates the time behaviour of one picker. */
export function createController(host: WarDatePicker): TimeFieldController {
  return new RangeTimeController(host);
}
