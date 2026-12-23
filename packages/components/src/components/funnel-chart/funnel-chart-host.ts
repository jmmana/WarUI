import type { SVGTemplateResult } from 'lit';
import type {
  WarChartMark,
  WarChartMessages,
} from '../chart-kit/chart-types.js';
import type { WarFunnelChartStageMetric } from './funnel-metrics.js';
import type { WarFunnelChart } from './war-funnel-chart.js';

/** Private and protected members of the funnel that its drawing functions use. */
export interface FunnelChartInternals {
  readonly metrics: WarFunnelChartStageMetric[];
  readonly direction: 'ltr' | 'rtl';
  readonly text: WarChartMessages;
  readonly resolvedLocale: string;
  visible(): WarChartMark[];
  shownValue(mark: WarChartMark): number;
  compareValue(mark: WarChartMark): number | undefined;
  mark(
    mark: WarChartMark,
    index: number,
    content: SVGTemplateResult | SVGTemplateResult[],
    transform?: string,
  ): SVGTemplateResult;
  fill(mark: WarChartMark, index: number): string;
  metric(key: string): WarFunnelChartStageMetric | undefined;
  percent(value: number): string;
  targetOf(mark: WarChartMark): number | null;
  labelOf(mark: WarChartMark): string;
}

export type FunnelChartHost = Pick<WarFunnelChart, keyof WarFunnelChart> &
  FunnelChartInternals;

/** Returns the funnel typed with the members its drawing functions use. */
export function getFunnelChartHost(element: WarFunnelChart): FunnelChartHost {
  return element as unknown as FunnelChartHost;
}
