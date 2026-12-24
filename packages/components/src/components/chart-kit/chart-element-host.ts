import type { WarChartElement } from './chart-element.js';
import { nothing, type PropertyValues, type SVGTemplateResult } from 'lit';
import type { LegendEntry } from '../bar-chart/bar-chart-legend.js';
import type { ChartExportFeature, WarChartFeature } from './chart-features.js';
import type { WarChartItemDetail, WarChartMark, WarChartMessages } from './chart-types.js';
import type { ChartBox } from './chart-element-types.js';

/** Private and protected members of WarChartElement used by the split modules. */
export interface ChartElementInternals {
  featureState: "" | "loading" | "error";
  measured: number;
  tip: { key: string; x: number; y: number; pinned: boolean; } | null;
  active: string;
  focusKey: string;
  drillPath: string[];
  tableOpen: boolean;
  announcement: string;
  playing: boolean;
  sourceData: unknown[] | undefined;
  sourceState: "" | "loading" | "error";
  progress: number;
  failure: string;
  marks: WarChartMark[];
  opened: Map<string, unknown[]>;
  previous: Map<string, number>;
  target: Map<string, number>;
  frameId: number;
  timer: number | undefined;
  abort: AbortController | undefined;
  anchor: string;
  idle: (() => void)[];
  appliedTheme: string[];
  features: Map<"export", Promise<ChartExportFeature>>;
  loadedFeatureSet: Set<"export">;
  uid: string;
  records(): unknown[];
  grouped(records: unknown[]): unknown[];
  readRecords(records: unknown[]): WarChartMark[];
  sortMarks(marks: WarChartMark[]): WarChartMark[];
  colorFor(mark: Partial<WarChartMark>, index: number): string;
  readonly text: WarChartMessages;
  formatPercent(percent: number, digits?: number): string;
  describe(mark: WarChartMark): string;
  delta(mark: WarChartMark): string;
  compareValue(mark: WarChartMark): number | undefined;
  detail(mark: WarChartMark): WarChartItemDetail;
  legendKey(mark: WarChartMark): string;
  visible(): WarChartMark[];
  legendEntries(): LegendEntry[];
  say(message: string): void;
  setSelection(keys: string[]): void;
  goTo(path: string[]): void;
  showFrame(frame: number): void;
  importFeature(name: WarChartFeature): Promise<ChartExportFeature>;
  settle(): void;
  readonly moves: boolean;
  tween(): void;
  shownValue(mark: WarChartMark): number;
  willUpdate(changed: PropertyValues): void;
  applyTheme(isChange: boolean): void;
  markNode(key: string): SVGGElement | undefined;
  mark(mark: WarChartMark, index: number, content: SVGTemplateResult | SVGTemplateResult[], transform?: string): SVGTemplateResult;
  fill(mark: WarChartMark, index: number): string;
  defs(marks: WarChartMark[]): import("lit").TemplateResult<2> | typeof nothing;
  markFrom(event: Event): WarChartMark | undefined;
  tipAt(key: string, pinned?: boolean): void;
  over(event: Event): void;
  out(): void;
  activate(mark: WarChartMark, extend?: boolean): void;
  press(event: MouseEvent): void;
  menu(event: Event, mark: WarChartMark): void;
  key(event: KeyboardEvent): void;
  focused(event: Event): void;
  tooltipContent(mark: WarChartMark): unknown;
  renderTooltip(): typeof nothing | import("lit").TemplateResult<1>;
  renderTable(): import("lit").TemplateResult<1>;
  renderState(kind: 'loading' | 'error' | 'empty'): import("lit").TemplateResult<1>;
  plotBox(): ChartBox;
  hasNoData(): boolean;
  entryKey(entry: LegendEntry): string;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
buildMarks(records: unknown[]): WarChartMark[];
draw(marks: WarChartMark[], box: { width: number; height: number }): unknown;
}

/** WarChartElement as the split modules see it: public members plus ChartElementInternals. */
export type ChartElementHost = Pick<WarChartElement, keyof WarChartElement> & ChartElementInternals;

/** Gives the split modules typed access to the element's private members. */
export function getChartElementHost(element: object): ChartElementHost {
  return element as unknown as ChartElementHost;
}
