/** Texts only the lazy parts of the chart say, kept off the first load. */
import { en } from '@warlockcode/warui-core/i18n/messages/gantt-chart-parts';
import { registerMessages } from '../../base/messages.js';

/** Adds the English texts; the locale module of the chart brings the others. */
export function setPartMessages(): void {
  registerMessages('gantt-chart-parts', 'en', en);
}
