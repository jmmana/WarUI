/** The texts only fills use; downloaded with them, not with the chart. */
import { en } from '@warlockcode/warui-core/i18n/messages/line-chart-fills';
import type { registerMessages } from '../../base/messages.js';

/** Takes the registry from the chart, so the fills do not split it off the first load. */
export function setFillMessages(register: typeof registerMessages): void {
  register('line-chart-fills', 'en', en);
}
