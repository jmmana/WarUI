/** The texts only fills use; imported with them, not with the chart. */
import { en } from '@warlockcode/warui-core/i18n/messages/line-chart-fills';
import { registerMessages } from '../../base/messages.js';

/** A call, not a bare import: bundlers drop those from this package. */
export function setFillMessages(): void {
  registerMessages('line-chart-fills', 'en', en);
}
