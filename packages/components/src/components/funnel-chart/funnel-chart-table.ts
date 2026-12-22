import { lookupMessage } from '../../base/messages.js';
import type { WarChartTableData } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';

/** Builds the accessible data table: value, share of first and previous, and loss. */
export function createFunnelTableData(host: FunnelChartHost): WarChartTableData {
  const compare = !!host.compareData;
  const round = (v: number) =>
    Math.round(v * 10 ** host.percentPrecision) / 10 ** host.percentPrecision;
  return {
    header: [
      host.text.item,
      host.text.value,
      lookupMessage('funnelChartOfFirstColumn', host.resolvedLocale),
      lookupMessage('funnelChartOfPreviousColumn', host.resolvedLocale),
      lookupMessage('funnelChartLost', host.resolvedLocale),
      ...(compare ? [host.text.previous] : []),
    ],
    rows: host.visible().map((mark) => {
      const m = host.metric(mark.key)!;
      return {
        key: mark.key,
        datum: mark.raw,
        category: mark.label,
        values: [
          mark.value,
          round(m.ofFirst),
          round(m.step),
          m.lost,
          ...(compare ? [host.compareValue(mark) ?? null] : []),
        ],
      };
    }),
  };
}
