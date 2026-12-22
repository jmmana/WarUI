import type { WarRadarChartSeries } from './radar-chart-types.js';
import type { WarRadarChartIndicator } from './radar-chart-types.js';
import type { SVGTemplateResult } from 'lit';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarRadarChart } from './war-radar-chart.js';

/** Every private member the chain classes of the radar-chart share. */
export interface RadarChartHostInternals {
  warnings: string[];
  readRecords: (records: unknown[]) => WarChartMark[];
  axes: WarRadarChartIndicator[];
  readonly changed: Map<string, number>;
  reported: string;
  option: <T>(name: string, own: T | undefined, fallback: T) => T;
  centre: [number, number, number];
  point: (index: number, fraction: number) => [number, number];
  fraction: (axis: WarRadarChartIndicator, value: number) => number;
  extent: (axis: WarRadarChartIndicator) => [number, number];
  axisText: (axis: WarRadarChartIndicator, value: number) => string;
  angle: (index: number) => number;
  plot: [number, number];
  renderGrid: () => SVGTemplateResult[];
  polygon: (values: (number | null)[], color: string, options: { fill?: boolean | undefined; dashed?: boolean | undefined; part?: string | undefined; }) => SVGTemplateResult;
  compareValue: (mark: WarChartMark) => number | undefined;
  readValue: (series: WarRadarChartSeries, axis: WarRadarChartIndicator, index: number) => number | null;
  view: (out: SVGTemplateResult[]) => SVGTemplateResult[];
  axisOf: (mark: WarChartMark) => WarRadarChartIndicator;
  readonly edits: { key: string; value: number; }[];
  dragging: string;
  marks: WarChartMark[];
  readonly zoomKey: (event: KeyboardEvent) => void;
  readonly keys: (event: KeyboardEvent) => void;
  readonly down: (event: PointerEvent) => void;
  readonly handleMove: (event: PointerEvent) => void;
  readonly release: () => void;
}

/** The element with its private members visible to the base classes. */
export type RadarChartHost = Pick<WarRadarChart, keyof WarRadarChart> & RadarChartHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getRadarChartHost(element: WarElement): RadarChartHost {
  return element as unknown as RadarChartHost;
}
