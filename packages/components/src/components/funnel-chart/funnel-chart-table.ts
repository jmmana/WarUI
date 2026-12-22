import { en } from '@warlockcode/warui-core/i18n/messages/funnel-chart';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import type { WarChartTableData } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';

registerMessages('funnel-chart', 'en', en);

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

/** Texts of one stage, already formatted, that its spoken summary joins. */
export interface FunnelStageSummary {
  label: string;
  value: string;
  first: string;
  previous: string;
  target: string | null;
  slow: boolean;
}

/** Builds the spoken summary of one stage in a locale. */
export function createStageSummary(
  locale: string,
  { target, slow, ...stage }: FunnelStageSummary,
): string {
  const goal =
    target === null
      ? ''
      : lookupMessage('funnelChartTarget', locale, { value: target });
  const summary = lookupMessage('funnelChartSummary', locale, stage);
  return `${summary}${goal}${slow ? lookupMessage('funnelChartBottleneck', locale) : ''}`;
}

export { createFunnelTableData as buildFunnelTableData };
