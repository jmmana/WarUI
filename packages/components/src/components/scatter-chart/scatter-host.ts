import type { WarScatterChart } from './war-scatter-chart.js';
import type { SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartItemDetail, WarChartMark } from '../chart-kit/chart-types.js';
import type { WarScatterScale, XY } from './scatter-math.js';
import type { ChartExportFeature } from '../chart-kit/chart-features.js';
import type { WarScatterView, Frame } from './scatter-types.js';

/** Private and protected members of WarScatterChart used by the split modules. */
export interface ScatterChartInternals {
  cursor: XY | null;
  band: XY[] | null;
  frameBox: Frame;
  skipped: number;
  reported: number;
  categories: string[];
  edits: { key: string; x: number; y: number; }[];
  moved: Map<string, XY>;
  gesture: { start: XY; key?: string; view?: WarScatterView; dragged: boolean; } | null;
  importFeature(): Promise<ChartExportFeature>;
  coordinate(value: unknown, type: WarScatterScale): number | null;
  buildMarks(records: unknown[]): WarChartMark[];
  legendKey(mark: WarChartMark): string;
  legendEntries(): { index: number; label: string; color: string; hidden: boolean; active: boolean; }[];
  compareValue(mark: WarChartMark): number | undefined;
  describe(mark: WarChartMark): string;
  tooltipContent(mark: WarChartMark): unknown;
  detail(mark: WarChartMark): WarChartItemDetail & { x: number; y: number; size?: number; };
  setView(view: WarScatterView | undefined): void;
  domain(values: number[], own: XY | undefined, view: XY | undefined, type: WarScatterScale): XY;
  ticks(type: WarScatterScale, [low, high]: XY, count: number): number[];
  axes(f: Frame, box: ChartBox, y2: Frame['y'] | null, y2Domain: XY): SVGTemplateResult[];
  overlays(marks: WarChartMark[], f: Frame): SVGTemplateResult[];
  draw(marks: WarChartMark[], box: ChartBox): SVGTemplateResult[];
  at(event: MouseEvent): XY;
  handleDown: (event: PointerEvent) => void;
  handleMove: (event: PointerEvent) => void;
  handleRelease: (event: PointerEvent) => void;
  handleSwallow: (event: Event) => void;
  handleWheel: (event: WheelEvent) => void;
  keys: (event: KeyboardEvent) => void;
  updated(): void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
uid: string;
active: string;
resolvedLocale: string;
selected: string[];
formatValue(value: number): string;
formatPercent(value: number): string;
shownValue(mark: WarChartMark): number;
delta(mark: WarChartMark): number | undefined;
text: Record<string, string> & { empty: string; value: string; item: string; chart: string };
colorFor(item: { key: string; value?: number; color?: string }, index: number): string;
mark(mark: WarChartMark, index: number, body: SVGTemplateResult): SVGTemplateResult;
fill(mark: WarChartMark, index: number): string;
visible(): WarChartMark[];
records: unknown[];
marks: WarChartMark[];
emit(name: string, detail?: Record<string, unknown>): boolean;
setSelection(keys: string[]): void;
feature<T>(name: string): T | undefined;
}

/** WarScatterChart as the split modules see it: public members plus ScatterChartInternals. */
export type ScatterChartHost = Pick<WarScatterChart, keyof WarScatterChart> & ScatterChartInternals;

/** Gives the split modules typed access to the element's private members. */
export function getScatterChartHost(element: object): ScatterChartHost {
  return element as unknown as ScatterChartHost;
}
