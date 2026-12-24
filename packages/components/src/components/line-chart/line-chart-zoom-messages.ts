/** The texts only the zoom uses; downloaded with it, not with the chart. */
import { en } from '@warlockcode/warui-core/i18n/messages/line-chart-zoom';
import type { registerMessages } from '../../base/messages.js';
import type { LineChartHost } from './line-chart-host.js';

/** Takes the registry from the chart; leaves texts already registered. */
export function setZoomMessages(
  chart: LineChartHost,
  register: typeof registerMessages,
): void {
  const key = 'lineChartResetZoom';
  if (chart.localize.message(key) === key)
    register('line-chart-zoom', 'en', en);
}
