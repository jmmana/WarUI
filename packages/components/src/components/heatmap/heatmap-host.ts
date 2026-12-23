import type { WarHeatmap } from './war-heatmap.js';
import { nothing, type PropertyValues, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarHeatmapGrid, WarHeatmapMerge } from './heatmap-data.js';
import type { CrunchJob } from './heatmap-crunch.js';
import type { TileManager } from './heatmap-tiles.js';
import type { WarHeatmapRule, WarHeatmapCellContext } from './heatmap-types.js';

/** Private and protected members of WarHeatmap used by the split modules. */
export interface HeatmapInternals {
  refineStep: number;
  overrides: Map<string, number | null>;
  grid: WarHeatmapGrid;
  baseline: WarHeatmapGrid | undefined;
  cells: Map<string, { row: number; column: number; value: number | null; }>;
  numbers: number[];
  merges: WarHeatmapMerge[];
  leaves: number[];
  reported: string;
  brushing: string;
  dragged: string;
  visibleCells: number;
  useCanvas: boolean;
  paint: { x: number; y: number; width: number; height: number; fill: string; opacity: number; }[];
  paintBox: { x: number; y: number; width: number; height: number; };
  colorCache: Map<string, string>;
  tiles: TileManager | undefined;
  tileMatrix: (number | null)[][];
  tileRange: string;
  tileFlush: number | undefined;
  refineTimer: number | undefined;
  job: CrunchJob | undefined;
  cost: number;
  parseRecords(records: unknown[]): WarHeatmapGrid;
  arrange(grid: WarHeatmapGrid): WarHeatmapGrid;
  buildMarks(records: unknown[]): WarChartMark[];
  category(row: string, column: string, source: unknown[]): { row: string; column: string; category: string } | undefined;
  readonly colorStops: { offset: number; color: string }[];
  position(value: number, low: number, high: number): number;
  ramp(t: number): string;
  colorValue(key: string): [number, number, number];
  colorOf(mark: WarChartMark): string;
  ruleOf(value: number): WarHeatmapRule | undefined;
  describe(mark: WarChartMark): string;
  tooltipContent(mark: WarChartMark): unknown;
  updated(changed: PropertyValues): void;
  hasNoData(): boolean;
  cssColor(value: string): string;
  paintCanvas(): void;
  restartRefinement(): void;
  startTiles(): Promise<void>;
  watchTiles(rows: [number, number], columns: [number, number]): void;
  activate(mark: WarChartMark, extend?: boolean): void;
  walk(event: KeyboardEvent): void;
  keyAt(event: Event): string;
  trimmed(label: string, axis: 'x' | 'y'): string;
  outline(cell: WarHeatmapCellContext, scale: number): SVGTemplateResult;
  draw(marks: WarChartMark[], box: ChartBox): SVGTemplateResult;
  renderScale(): typeof nothing | import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
say(message: string): void;
setSelection(keys: string[], cause?: string): void;
active: string;
uid: string;
resolvedLocale: string;
formatValue(value: number): string;
formatPercent(value: number): string;
mark(mark: WarChartMark, index: number, body: unknown): SVGTemplateResult;
fill(mark: WarChartMark, index: number): string;
visible(): WarChartMark[];
records(): unknown[];
detail(mark: WarChartMark): unknown;
detail_: unknown;
plotBox(): ChartBox;
text: Record<string, string> & { empty: string; value: string; row: string; column: string; label: string; chart: string; item: string };
marks: WarChartMark[];
}

/** WarHeatmap as the split modules see it: public members plus HeatmapInternals. */
export type HeatmapHost = Pick<WarHeatmap, keyof WarHeatmap> & HeatmapInternals;

/** Gives the split modules typed access to the element's private members. */
export function getHeatmapHost(element: object): HeatmapHost {
  return element as unknown as HeatmapHost;
}
