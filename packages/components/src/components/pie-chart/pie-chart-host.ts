import type { SVGTemplateResult } from 'lit';
import type {
  WarChartMark,
  WarChartMessages,
} from '../chart-kit/chart-types.js';
import type { WarPieChart } from './war-pie-chart.js';

/** Private members of WarPieChart that the split files use. */
export interface PieChartInternals {
  reported: string;
  warnings: string[];
  active: string;
  colorFor: (mark: Partial<WarChartMark>, index: number) => string;
  direction: 'ltr' | 'rtl';
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  feature: <T>(name: string) => T | undefined;
  fill: (mark: WarChartMark, index: number) => string;
  formatPercent: (percent: number, digits?: number) => string;
  readonly hole: number;
  mark: (
    mark: WarChartMark,
    index: number,
    content: SVGTemplateResult | SVGTemplateResult[],
    transform?: string,
  ) => SVGTemplateResult;
  marks: WarChartMark[];
  readRecords: (records: unknown[]) => WarChartMark[];
  shownValue: (mark: WarChartMark) => number;
  sortMarks: (marks: WarChartMark[]) => WarChartMark[];
  readonly span: number;
  readonly start: number;
  text: WarChartMessages;
  visible: () => WarChartMark[];
}

/** WarPieChart as the split files see it: its public members plus PieChartInternals. */
export type PieChartHost = Pick<WarPieChart, keyof WarPieChart> &
  PieChartInternals;

/** Gives the split files typed access to the private members of the pie chart. */
export function getPieChartHost(element: WarPieChart): PieChartHost {
  return element as unknown as PieChartHost;
}
