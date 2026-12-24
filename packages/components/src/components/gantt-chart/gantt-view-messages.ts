/** Texts only the narrow layouts and the table view say, kept off the first load. */
import { en } from '@warlockcode/warui-core/i18n/messages/gantt-chart-views';
import { registerMessages } from '../../base/messages.js';

/** Adds the English texts; the locale module of the chart brings the others. */
export function setViewMessages(): void {
  registerMessages('gantt-chart-views', 'en', en);
}
